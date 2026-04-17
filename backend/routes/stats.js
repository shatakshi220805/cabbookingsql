const router = require('express').Router();
const auth = require('../middleware/auth');
const { pool } = require('../db');

// Get user dashboard stats
router.get('/me', auth, async (req, res) => {
  const uid = req.user.user_id;
  const [[counts]] = await pool.query(`
    SELECT
      COUNT(b.booking_id) as total_bookings,
      SUM(b.status = 'Completed') as completed,
      SUM(b.status = 'Cancelled') as cancelled,
      SUM(r.status = 'Ongoing') as active
    FROM Bookings b
    LEFT JOIN Rides r ON b.booking_id = r.booking_id
    WHERE b.user_id = ?
  `, [uid]);

  const [[money]] = await pool.query(`
    SELECT
      COALESCE(SUM(p.amount), 0) as total_spent,
      COUNT(p.payment_id) as total_payments,
      COALESCE(AVG(p.amount), 0) as avg_fare
    FROM Payments p
    JOIN Rides r ON p.ride_id = r.ride_id
    JOIN Bookings b ON r.booking_id = b.booking_id
    WHERE b.user_id = ? AND p.payment_status = 'Success'
  `, [uid]);

  const [[reviews]] = await pool.query(`
    SELECT COUNT(*) as total_reviews, COALESCE(AVG(rating),0) as avg_rating
    FROM Reviews WHERE user_id = ?
  `, [uid]);

  const [monthly] = await pool.query(`
    SELECT
      DATE_FORMAT(b.booking_time, '%Y-%m') as month,
      COUNT(*) as rides,
      COALESCE(SUM(p.amount), 0) as spent
    FROM Bookings b
    LEFT JOIN Rides r ON b.booking_id = r.booking_id
    LEFT JOIN Payments p ON r.ride_id = p.ride_id AND p.payment_status = 'Success'
    WHERE b.user_id = ? AND b.booking_time >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
    GROUP BY month
    ORDER BY month ASC
  `, [uid]);

  res.json({ ...counts, ...money, ...reviews, monthly });
});

module.exports = router;

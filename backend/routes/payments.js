const router = require('express').Router();
const auth = require('../middleware/auth');
const { pool } = require('../db');

// Make payment
router.post('/', auth, async (req, res) => {
  const { ride_id, payment_method } = req.body;
  try {
    const [ride] = await pool.query('SELECT * FROM Rides WHERE ride_id = ?', [ride_id]);
    if (!ride.length) return res.status(404).json({ error: 'Ride not found' });

    const [existing] = await pool.query(
      'SELECT * FROM Payments WHERE ride_id = ? AND payment_status = "Success"', [ride_id]
    );
    if (existing.length) return res.status(400).json({ error: 'Already paid' });

    const [result] = await pool.query(
      'INSERT INTO Payments (ride_id, amount, payment_method, payment_status) VALUES (?, ?, ?, "Success")',
      [ride_id, ride[0].fare, payment_method]
    );
    await pool.query(
      'UPDATE Bookings SET status = "Completed" WHERE booking_id = ?',
      [ride[0].booking_id]
    );
    res.json({ payment_id: result.insertId, amount: ride[0].fare, status: 'Success' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get payment history (paginated)
router.get('/history', auth, async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(`
    SELECT p.payment_id, p.amount, p.payment_method, p.payment_status, p.payment_date,
           r.ride_id, r.distance, r.start_time, r.end_time,
           pl.address as from_address, pl.city as from_city,
           dl.address as to_address, dl.city as to_city,
           d.name as driver_name, d.rating as driver_rating,
           v.vehicle_type, v.vehicle_number, v.model as vehicle_model
    FROM Payments p
    JOIN Rides r ON p.ride_id = r.ride_id
    JOIN Bookings b ON r.booking_id = b.booking_id
    JOIN Locations pl ON b.pickup_location_id = pl.location_id
    JOIN Locations dl ON b.drop_location_id = dl.location_id
    JOIN Drivers d ON r.driver_id = d.driver_id
    JOIN Vehicles v ON d.driver_id = v.driver_id
    WHERE b.user_id = ?
    ORDER BY p.payment_date DESC
    LIMIT ? OFFSET ?
  `, [req.user.user_id, limit, offset]);

  const [[{ total }]] = await pool.query(`
    SELECT COUNT(*) as total
    FROM Payments p
    JOIN Rides r ON p.ride_id = r.ride_id
    JOIN Bookings b ON r.booking_id = b.booking_id
    WHERE b.user_id = ?
  `, [req.user.user_id]);

  res.json({ payments: rows, total, page, pages: Math.ceil(total / limit) });
});

module.exports = router;

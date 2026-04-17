const router = require('express').Router();
const auth = require('../middleware/auth');
const { pool } = require('../db');

// Add review
router.post('/', auth, async (req, res) => {
  const { ride_id, rating, comment } = req.body;
  const user_id = req.user.user_id;
  try {
    const [result] = await pool.query(
      'INSERT INTO Reviews (ride_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [ride_id, user_id, rating, comment]
    );
    const [ride] = await pool.query('SELECT driver_id FROM Rides WHERE ride_id = ?', [ride_id]);
    if (ride.length) {
      await pool.query(
        `UPDATE Drivers SET rating = (
          SELECT ROUND(AVG(rv.rating), 2) FROM Reviews rv
          JOIN Rides r ON rv.ride_id = r.ride_id
          WHERE r.driver_id = ?
        ) WHERE driver_id = ?`,
        [ride[0].driver_id, ride[0].driver_id]
      );
    }
    res.json({ review_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get reviews for user's rides (paginated)
router.get('/my', auth, async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(`
    SELECT rv.review_id, rv.rating, rv.comment, rv.created_at,
           d.name as driver_name, d.rating as driver_avg_rating,
           v.vehicle_type, v.vehicle_number,
           pl.city as from_city, dl.city as to_city,
           r.fare, r.distance
    FROM Reviews rv
    JOIN Rides r ON rv.ride_id = r.ride_id
    JOIN Drivers d ON r.driver_id = d.driver_id
    JOIN Vehicles v ON d.driver_id = v.driver_id
    JOIN Bookings b ON r.booking_id = b.booking_id
    JOIN Locations pl ON b.pickup_location_id = pl.location_id
    JOIN Locations dl ON b.drop_location_id = dl.location_id
    WHERE rv.user_id = ?
    ORDER BY rv.created_at DESC
    LIMIT ? OFFSET ?
  `, [req.user.user_id, limit, offset]);

  const [[{ total }]] = await pool.query(
    'SELECT COUNT(*) as total FROM Reviews WHERE user_id = ?',
    [req.user.user_id]
  );

  res.json({ reviews: rows, total, page, pages: Math.ceil(total / limit) });
});

module.exports = router;

const router = require('express').Router();
const auth = require('../middleware/auth');
const { pool } = require('../db');

// Get all locations
router.get('/locations', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM Locations ORDER BY city, address');
  res.json(rows);
});

// Create booking
router.post('/', auth, async (req, res) => {
  const { pickup_location_id, drop_location_id } = req.body;
  const user_id = req.user.user_id;
  try {
    const [result] = await pool.query(
      'INSERT INTO Bookings (user_id, pickup_location_id, drop_location_id, status) VALUES (?, ?, ?, "Pending")',
      [user_id, pickup_location_id, drop_location_id]
    );

    // Auto-assign available driver
    const [drivers] = await pool.query(
      `SELECT d.driver_id, v.vehicle_type, v.vehicle_number, v.model, v.color, d.name as driver_name, d.phone as driver_phone, d.rating
       FROM Drivers d
       JOIN Vehicles v ON d.driver_id = v.driver_id
       WHERE v.status = 'Available'
       ORDER BY RAND()
       LIMIT 1`
    );
    if (!drivers.length) return res.status(400).json({ error: 'No drivers available right now' });

    const driver = drivers[0];
    const distance = parseFloat((Math.random() * 38 + 2).toFixed(2));
    const fare = parseFloat((distance * 12 + 30).toFixed(2));

    const [ride] = await pool.query(
      'INSERT INTO Rides (booking_id, driver_id, start_time, distance, fare, status) VALUES (?, ?, NOW(), ?, ?, "Ongoing")',
      [result.insertId, driver.driver_id, distance, fare]
    );

    await pool.query('UPDATE Vehicles SET status = "On Trip" WHERE driver_id = ?', [driver.driver_id]);
    await pool.query('UPDATE Bookings SET status = "Confirmed" WHERE booking_id = ?', [result.insertId]);

    res.json({
      booking_id: result.insertId,
      ride_id: ride.insertId,
      driver_id: driver.driver_id,
      driver_name: driver.driver_name,
      driver_phone: driver.driver_phone,
      driver_rating: driver.rating,
      vehicle_type: driver.vehicle_type,
      vehicle_number: driver.vehicle_number,
      vehicle_model: driver.model,
      vehicle_color: driver.color,
      distance,
      fare,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user bookings with full details (paginated)
router.get('/my', auth, async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(`
    SELECT b.booking_id, b.status as booking_status, b.booking_time,
           pl.address as pickup_address, pl.city as pickup_city,
           dl.address as drop_address, dl.city as drop_city,
           r.ride_id, r.fare, r.distance, r.status as ride_status,
           r.start_time, r.end_time,
           d.name as driver_name, d.phone as driver_phone, d.rating as driver_rating,
           v.vehicle_type, v.vehicle_number, v.model as vehicle_model, v.color as vehicle_color,
           p.payment_id, p.payment_status, p.payment_method, p.amount,
           rv.review_id, rv.rating as review_rating
    FROM Bookings b
    LEFT JOIN Locations pl ON b.pickup_location_id = pl.location_id
    LEFT JOIN Locations dl ON b.drop_location_id = dl.location_id
    LEFT JOIN Rides r ON b.booking_id = r.booking_id
    LEFT JOIN Drivers d ON r.driver_id = d.driver_id
    LEFT JOIN Vehicles v ON d.driver_id = v.driver_id
    LEFT JOIN Payments p ON r.ride_id = p.ride_id
    LEFT JOIN Reviews rv ON r.ride_id = rv.ride_id AND rv.user_id = b.user_id
    WHERE b.user_id = ?
    ORDER BY b.booking_time DESC
    LIMIT ? OFFSET ?
  `, [req.user.user_id, limit, offset]);

  const [[{ total }]] = await pool.query(
    'SELECT COUNT(*) as total FROM Bookings WHERE user_id = ?',
    [req.user.user_id]
  );

  res.json({ rides: rows, total, page, pages: Math.ceil(total / limit) });
});

// Complete ride
router.put('/:ride_id/complete', auth, async (req, res) => {
  const { ride_id } = req.params;
  const [ride] = await pool.query('SELECT * FROM Rides WHERE ride_id = ?', [ride_id]);
  if (!ride.length) return res.status(404).json({ error: 'Ride not found' });
  await pool.query('UPDATE Rides SET status = "Completed", end_time = NOW() WHERE ride_id = ?', [ride_id]);
  await pool.query('UPDATE Vehicles SET status = "Available" WHERE driver_id = ?', [ride[0].driver_id]);
  await pool.query(
    'UPDATE Drivers SET total_rides = total_rides + 1 WHERE driver_id = ?',
    [ride[0].driver_id]
  );
  res.json({ message: 'Ride completed' });
});

module.exports = router;

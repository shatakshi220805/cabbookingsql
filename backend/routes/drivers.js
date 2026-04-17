const router = require('express').Router();
const auth = require('../middleware/auth');
const { pool } = require('../db');

// Get top rated drivers
router.get('/top', auth, async (req, res) => {
  const [rows] = await pool.query(`
    SELECT d.driver_id, d.name, d.phone, d.rating, d.total_rides,
           v.vehicle_type, v.vehicle_number, v.model, v.color, v.capacity, v.status
    FROM Drivers d
    JOIN Vehicles v ON d.driver_id = v.driver_id
    ORDER BY d.rating DESC, d.total_rides DESC
    LIMIT 20
  `);
  res.json(rows);
});

// Get available drivers
router.get('/available', auth, async (req, res) => {
  const [rows] = await pool.query(`
    SELECT d.driver_id, d.name, d.rating, d.total_rides,
           v.vehicle_type, v.vehicle_number, v.model, v.color, v.capacity
    FROM Drivers d
    JOIN Vehicles v ON d.driver_id = v.driver_id
    WHERE v.status = 'Available'
    ORDER BY d.rating DESC
  `);
  res.json(rows);
});

module.exports = router;

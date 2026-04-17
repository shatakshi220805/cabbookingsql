const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  multipleStatements: true,
});

const initDB = async () => {
  const conn = await pool.getConnection();
  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``);
    await conn.query(`USE \`${process.env.DB_NAME}\``);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS Users (
        user_id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100),
        phone VARCHAR(15),
        email VARCHAR(100) UNIQUE,
        password VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS Drivers (
        driver_id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100),
        phone VARCHAR(15),
        license_no VARCHAR(50),
        rating DECIMAL(3,2) DEFAULT 4.50,
        total_rides INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS Vehicles (
        vehicle_id INT PRIMARY KEY AUTO_INCREMENT,
        driver_id INT,
        vehicle_type VARCHAR(50),
        vehicle_number VARCHAR(20),
        capacity INT,
        color VARCHAR(30),
        model VARCHAR(50),
        status VARCHAR(20) DEFAULT 'Available',
        FOREIGN KEY (driver_id) REFERENCES Drivers(driver_id)
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS Locations (
        location_id INT PRIMARY KEY AUTO_INCREMENT,
        address TEXT,
        city VARCHAR(50),
        pincode VARCHAR(10),
        state VARCHAR(50),
        lat DECIMAL(10,7),
        lng DECIMAL(10,7)
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS Bookings (
        booking_id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT,
        pickup_location_id INT,
        drop_location_id INT,
        booking_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(50) DEFAULT 'Pending',
        FOREIGN KEY (user_id) REFERENCES Users(user_id),
        FOREIGN KEY (pickup_location_id) REFERENCES Locations(location_id),
        FOREIGN KEY (drop_location_id) REFERENCES Locations(location_id)
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS Rides (
        ride_id INT PRIMARY KEY AUTO_INCREMENT,
        booking_id INT UNIQUE,
        driver_id INT,
        start_time DATETIME,
        end_time DATETIME,
        distance DECIMAL(6,2),
        fare DECIMAL(10,2),
        status VARCHAR(50) DEFAULT 'Ongoing',
        FOREIGN KEY (booking_id) REFERENCES Bookings(booking_id),
        FOREIGN KEY (driver_id) REFERENCES Drivers(driver_id)
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS Payments (
        payment_id INT PRIMARY KEY AUTO_INCREMENT,
        ride_id INT,
        amount DECIMAL(10,2),
        payment_method VARCHAR(50),
        payment_status VARCHAR(20) DEFAULT 'Pending',
        payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (ride_id) REFERENCES Rides(ride_id)
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS Reviews (
        review_id INT PRIMARY KEY AUTO_INCREMENT,
        ride_id INT,
        user_id INT,
        rating INT CHECK (rating BETWEEN 1 AND 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (ride_id) REFERENCES Rides(ride_id),
        FOREIGN KEY (user_id) REFERENCES Users(user_id)
      )
    `);

    console.log('✅ Database initialized successfully');
  } finally {
    conn.release();
  }
};

module.exports = { pool, initDB };

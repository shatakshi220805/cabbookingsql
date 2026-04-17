-- ============================================================
--  CabBookingDelhi — MySQL Setup Script
--  Run this ONCE before starting the app or seeder
--  Usage: mysql -u root < setup_mysql.sql
-- ============================================================

-- Create database
CREATE DATABASE IF NOT EXISTS `cabbookingdelhi`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `cabbookingdelhi`;

-- ============================================================
--  TABLE 1: Users
-- ============================================================
CREATE TABLE IF NOT EXISTS Users (
  user_id    INT          PRIMARY KEY AUTO_INCREMENT,
  name       VARCHAR(100) NOT NULL,
  phone      VARCHAR(15),
  email      VARCHAR(100) UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  TABLE 2: Drivers
-- ============================================================
CREATE TABLE IF NOT EXISTS Drivers (
  driver_id  INT           PRIMARY KEY AUTO_INCREMENT,
  name       VARCHAR(100)  NOT NULL,
  phone      VARCHAR(15),
  license_no VARCHAR(50)   UNIQUE,
  rating     DECIMAL(3,2)  DEFAULT 4.50,
  total_rides INT          DEFAULT 0,
  created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  TABLE 3: Vehicles  (FK → Drivers)
-- ============================================================
CREATE TABLE IF NOT EXISTS Vehicles (
  vehicle_id     INT         PRIMARY KEY AUTO_INCREMENT,
  driver_id      INT         NOT NULL,
  vehicle_type   VARCHAR(50),          -- Auto / Hatchback / Sedan / SUV / Premium
  vehicle_number VARCHAR(20) UNIQUE,   -- Delhi plate e.g. DL07AB1234
  capacity       INT,
  color          VARCHAR(30),
  model          VARCHAR(50),
  status         VARCHAR(20) DEFAULT 'Available',
  FOREIGN KEY (driver_id) REFERENCES Drivers(driver_id) ON DELETE CASCADE);
);

-- ============================================================
--  TABLE 4: Locations  (Delhi areas only)
-- ============================================================
CREATE TABLE IF NOT EXISTS Locations (
  location_id INT           PRIMARY KEY AUTO_INCREMENT,
  address     TEXT          NOT NULL,   -- e.g. Connaught Place
  city        VARCHAR(50),              -- e.g. Central Delhi / South Delhi
  pincode     VARCHAR(10),
  state       VARCHAR(50)   DEFAULT 'Delhi',
  lat         DECIMAL(10,7),
  lng         DECIMAL(10,7)
);

-- ============================================================
--  TABLE 5: Bookings  (FK → Users, Locations ×2)
-- ============================================================
CREATE TABLE IF NOT EXISTS Bookings (
  booking_id         INT      PRIMARY KEY AUTO_INCREMENT,
  user_id            INT      NOT NULL,
  pickup_location_id INT      NOT NULL,
  drop_location_id   INT      NOT NULL,
  booking_time       DATETIME DEFAULT CURRENT_TIMESTAMP,
  status             VARCHAR(50) DEFAULT 'Pending',   -- Pending / Confirmed / Completed / Cancelled
  FOREIGN KEY (user_id)            REFERENCES Users(user_id)          ON DELETE CASCADE,
  FOREIGN KEY (pickup_location_id) REFERENCES Locations(location_id),
  FOREIGN KEY (drop_location_id)   REFERENCES Locations(location_id)
);

-- ============================================================
--  TABLE 6: Rides  (FK → Bookings, Drivers)
-- ============================================================
CREATE TABLE IF NOT EXISTS Rides (
  ride_id    INT           PRIMARY KEY AUTO_INCREMENT,
  booking_id INT           UNIQUE NOT NULL,
  driver_id  INT           NOT NULL,
  start_time DATETIME,
  end_time   DATETIME,
  distance   DECIMAL(6,2),   -- km within Delhi
  fare       DECIMAL(10,2),  -- INR
  status     VARCHAR(50)     DEFAULT 'Ongoing',  -- Ongoing / Completed
  FOREIGN KEY (booking_id) REFERENCES Bookings(booking_id) ON DELETE CASCADE,
  FOREIGN KEY (driver_id)  REFERENCES Drivers(driver_id)
);

-- ============================================================
--  TABLE 7: Payments  (FK → Rides)
-- ============================================================
CREATE TABLE IF NOT EXISTS Payments (
  payment_id     INT           PRIMARY KEY AUTO_INCREMENT,
  ride_id        INT           NOT NULL,
  amount         DECIMAL(10,2),
  payment_method VARCHAR(50),   -- UPI / Card / Cash / Paytm Wallet
  payment_status VARCHAR(20)    DEFAULT 'Pending',  -- Pending / Success / Failed
  payment_date   DATETIME       DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ride_id) REFERENCES Rides(ride_id) ON DELETE CASCADE
);

-- ============================================================
--  TABLE 8: Reviews  (FK → Rides, Users)
-- ============================================================
CREATE TABLE IF NOT EXISTS Reviews (
  review_id  INT  PRIMARY KEY AUTO_INCREMENT,
  ride_id    INT  NOT NULL,
  user_id    INT  NOT NULL,
  rating     INT  CHECK (rating BETWEEN 1 AND 5),
  comment    TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ride_id) REFERENCES Rides(ride_id)  ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES Users(user_id)  ON DELETE CASCADE
);

-- ============================================================
--  USEFUL VIEWS  (run after seeding to see data easily)
-- ============================================================

-- Full ride detail view
CREATE OR REPLACE VIEW v_ride_details AS
SELECT
  b.booking_id,
  b.booking_time,
  b.status AS booking_status,
  u.name   AS user_name,
  u.email  AS user_email,
  pl.address AS pickup_address,
  pl.city    AS pickup_area,
  dl.address AS drop_address,
  dl.city    AS drop_area,
  r.ride_id,
  r.distance,
  r.fare,
  r.status  AS ride_status,
  r.start_time,
  r.end_time,
  d.name    AS driver_name,
  d.phone   AS driver_phone,
  d.rating  AS driver_rating,
  v.vehicle_type,
  v.vehicle_number,
  v.model   AS vehicle_model,
  v.color   AS vehicle_color,
  p.payment_id,
  p.payment_method,
  p.payment_status,
  p.amount  AS payment_amount,
  rv.rating AS review_rating,
  rv.comment AS review_comment
FROM Bookings b
JOIN Users u        ON b.user_id            = u.user_id
JOIN Locations pl   ON b.pickup_location_id = pl.location_id
JOIN Locations dl   ON b.drop_location_id   = dl.location_id
LEFT JOIN Rides r   ON b.booking_id         = r.booking_id
LEFT JOIN Drivers d ON r.driver_id          = d.driver_id
LEFT JOIN Vehicles v ON d.driver_id         = v.driver_id
LEFT JOIN Payments p ON r.ride_id           = p.ride_id
LEFT JOIN Reviews rv ON r.ride_id           = rv.ride_id AND rv.user_id = b.user_id;

-- Driver performance summary
CREATE OR REPLACE VIEW v_driver_stats AS
SELECT
  d.driver_id,
  d.name       AS driver_name,
  d.license_no,
  d.rating,
  d.total_rides,
  v.vehicle_type,
  v.vehicle_number,
  v.model,
  v.color,
  v.status     AS vehicle_status,
  COUNT(r.ride_id)                   AS actual_rides,
  ROUND(AVG(rv.rating), 2)           AS avg_review_rating,
  ROUND(SUM(r.fare), 2)              AS total_earnings
FROM Drivers d
LEFT JOIN Vehicles v ON d.driver_id = v.driver_id
LEFT JOIN Rides r    ON d.driver_id = r.driver_id AND r.status = 'Completed'
LEFT JOIN Reviews rv ON r.ride_id   = rv.ride_id
GROUP BY d.driver_id, d.name, d.license_no, d.rating, d.total_rides,
         v.vehicle_type, v.vehicle_number, v.model, v.color, v.status;

-- Location popularity
CREATE OR REPLACE VIEW v_location_stats AS
SELECT
  l.location_id,
  l.address,
  l.city AS area,
  l.pincode,
  l.lat,
  l.lng,
  COUNT(DISTINCT b_pick.booking_id) AS pickup_count,
  COUNT(DISTINCT b_drop.booking_id) AS drop_count
FROM Locations l
LEFT JOIN Bookings b_pick ON l.location_id = b_pick.pickup_location_id
LEFT JOIN Bookings b_drop ON l.location_id = b_drop.drop_location_id
GROUP BY l.location_id, l.address, l.city, l.pincode, l.lat, l.lng
ORDER BY (pickup_count + drop_count) DESC;

-- ============================================================
--  INDEXES for better performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_bookings_user    ON Bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status  ON Bookings(status);
CREATE INDEX IF NOT EXISTS idx_rides_driver     ON Rides(driver_id);
CREATE INDEX IF NOT EXISTS idx_rides_status     ON Rides(status);
CREATE INDEX IF NOT EXISTS idx_payments_ride    ON Payments(ride_id);
CREATE INDEX IF NOT EXISTS idx_reviews_ride     ON Reviews(ride_id);
CREATE INDEX IF NOT EXISTS idx_locations_city   ON Locations(city);

SELECT 'CabBookingDelhi schema created successfully!' AS status;

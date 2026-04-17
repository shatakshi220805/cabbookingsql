# CabBookingDelhi - Delhi-Only Cab Booking System

Full-stack cab booking app confined to Delhi NCT with 52 real Delhi locations, proper coordinates, Delhi DL license plates, and 5000+ records across 8 related MySQL tables.

## Step-by-Step: Load into your MySQL

### Step 1 - Open MySQL (no password)
```
mysql -u root
```

### Step 2 - Create schema
```
source /full/path/to/cab-delhi/backend/setup_mysql.sql
```
OR from terminal:
```
mysql -u root < backend/setup_mysql.sql
```

### Step 3 - Install dependencies
```
cd backend && npm install
```

### Step 4 - Seed 5000+ rows
```
node seed.js
```

### Step 5 - Verify in MySQL
```sql
USE CabBookingDelhi;
SELECT 'Users', COUNT(*) FROM Users UNION ALL SELECT 'Drivers', COUNT(*) FROM Drivers UNION ALL SELECT 'Vehicles', COUNT(*) FROM Vehicles UNION ALL SELECT 'Locations', COUNT(*) FROM Locations UNION ALL SELECT 'Bookings', COUNT(*) FROM Bookings UNION ALL SELECT 'Rides', COUNT(*) FROM Rides UNION ALL SELECT 'Payments', COUNT(*) FROM Payments UNION ALL SELECT 'Reviews', COUNT(*) FROM Reviews;
```

### Step 6 - Start backend
```
node server.js
```
Runs on http://localhost:5001

### Step 7 - Start frontend
```
cd frontend && npm install && npm start
```
Runs on http://localhost:3000

## Test Login
- Password for ALL users: password123
- Get an email: SELECT email FROM Users LIMIT 5;

## Schema Relations
Users → Bookings ← Locations (pickup + drop)
Bookings → Rides ← Drivers → Vehicles
Rides → Payments
Rides + Users → Reviews

## Troubleshooting
If "Access denied": mysql -u root --skip-password then: ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY ''; FLUSH PRIVILEGES;

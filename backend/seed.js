/**
 * seed.js — Delhi-only realistic data seeder for CabBookingDelhi
 * Run: node seed.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  multipleStatements: true,
});

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = arr => arr[rand(0, arr.length - 1)];
const randFloat = (min, max, dec = 2) => parseFloat((Math.random() * (max - min) + min).toFixed(dec));
const randDate = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - rand(0, daysAgo));
  d.setHours(rand(5, 23), rand(0, 59), rand(0, 59));
  return d.toISOString().slice(0, 19).replace('T', ' ');
};
const chunkArray = (arr, size) => {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
  return chunks;
};

const delhiLocations = [
  { address: 'Connaught Place', city: 'Central Delhi', pincode: '110001', lat: 28.6315, lng: 77.2167 },
  { address: 'Janpath', city: 'Central Delhi', pincode: '110001', lat: 28.6272, lng: 77.2190 },
  { address: 'Mandi House', city: 'Central Delhi', pincode: '110001', lat: 28.6247, lng: 77.2335 },
  { address: 'India Gate', city: 'New Delhi', pincode: '110002', lat: 28.6129, lng: 77.2295 },
  { address: 'Khan Market', city: 'New Delhi', pincode: '110003', lat: 28.5998, lng: 77.2265 },
  { address: 'Lodhi Road', city: 'New Delhi', pincode: '110003', lat: 28.5931, lng: 77.2263 },
  { address: 'Lajpat Nagar', city: 'South Delhi', pincode: '110024', lat: 28.5677, lng: 77.2433 },
  { address: 'Greater Kailash I', city: 'South Delhi', pincode: '110048', lat: 28.5503, lng: 77.2333 },
  { address: 'Hauz Khas', city: 'South Delhi', pincode: '110016', lat: 28.5494, lng: 77.2001 },
  { address: 'Green Park', city: 'South Delhi', pincode: '110016', lat: 28.5605, lng: 77.2069 },
  { address: 'Saket', city: 'South Delhi', pincode: '110017', lat: 28.5245, lng: 77.2066 },
  { address: 'Malviya Nagar', city: 'South Delhi', pincode: '110017', lat: 28.5329, lng: 77.2027 },
  { address: 'Vasant Kunj', city: 'South-West Delhi', pincode: '110070', lat: 28.5206, lng: 77.1579 },
  { address: 'South Extension Part I', city: 'South Delhi', pincode: '110049', lat: 28.5710, lng: 77.2226 },
  { address: 'Nehru Place', city: 'South Delhi', pincode: '110019', lat: 28.5491, lng: 77.2519 },
  { address: 'Preet Vihar', city: 'East Delhi', pincode: '110092', lat: 28.6427, lng: 77.2955 },
  { address: 'Laxmi Nagar', city: 'East Delhi', pincode: '110092', lat: 28.6340, lng: 77.2790 },
  { address: 'Mayur Vihar Phase 1', city: 'East Delhi', pincode: '110091', lat: 28.6089, lng: 77.2942 },
  { address: 'Patparganj', city: 'East Delhi', pincode: '110092', lat: 28.6283, lng: 77.2980 },
  { address: 'Vivek Vihar', city: 'East Delhi', pincode: '110095', lat: 28.6689, lng: 77.3108 },
  { address: 'Janakpuri', city: 'West Delhi', pincode: '110058', lat: 28.6207, lng: 77.0861 },
  { address: 'Rajouri Garden', city: 'West Delhi', pincode: '110027', lat: 28.6490, lng: 77.1230 },
  { address: 'Paschim Vihar', city: 'West Delhi', pincode: '110063', lat: 28.6678, lng: 77.1024 },
  { address: 'Tilak Nagar', city: 'West Delhi', pincode: '110018', lat: 28.6372, lng: 77.0949 },
  { address: 'Dwarka Sector 10', city: 'West Delhi', pincode: '110075', lat: 28.5831, lng: 77.0595 },
  { address: 'Dwarka Sector 21', city: 'West Delhi', pincode: '110077', lat: 28.5526, lng: 77.0598 },
  { address: 'Rohini Sector 3', city: 'North Delhi', pincode: '110085', lat: 28.7208, lng: 77.1068 },
  { address: 'Rohini Sector 9', city: 'North Delhi', pincode: '110085', lat: 28.7388, lng: 77.0887 },
  { address: 'Pitampura', city: 'North Delhi', pincode: '110034', lat: 28.7011, lng: 77.1350 },
  { address: 'Model Town', city: 'North Delhi', pincode: '110009', lat: 28.7090, lng: 77.1907 },
  { address: 'GTB Nagar', city: 'North Delhi', pincode: '110009', lat: 28.6997, lng: 77.2059 },
  { address: 'Civil Lines', city: 'North Delhi', pincode: '110054', lat: 28.6803, lng: 77.2285 },
  { address: 'Shahdara', city: 'North-East Delhi', pincode: '110032', lat: 28.6724, lng: 77.2894 },
  { address: 'Dilshad Garden', city: 'North-East Delhi', pincode: '110095', lat: 28.6838, lng: 77.3108 },
  { address: 'Yamuna Vihar', city: 'North-East Delhi', pincode: '110053', lat: 28.7047, lng: 77.2833 },
  { address: 'Vasant Vihar', city: 'South-West Delhi', pincode: '110057', lat: 28.5592, lng: 77.1677 },
  { address: 'Munirka', city: 'South-West Delhi', pincode: '110067', lat: 28.5572, lng: 77.1734 },
  { address: 'RK Puram Sector 1', city: 'South-West Delhi', pincode: '110022', lat: 28.5644, lng: 77.1720 },
  { address: 'New Delhi Railway Station', city: 'Central Delhi', pincode: '110055', lat: 28.6431, lng: 77.2200 },
  { address: 'Hazrat Nizamuddin Station', city: 'South Delhi', pincode: '110013', lat: 28.5872, lng: 77.2500 },
  { address: 'IGI Airport Terminal 3', city: 'South-West Delhi', pincode: '110037', lat: 28.5562, lng: 77.1000 },
  { address: 'IGI Airport Terminal 1', city: 'South-West Delhi', pincode: '110037', lat: 28.5665, lng: 77.0893 },
  { address: 'Kashmere Gate ISBT', city: 'North Delhi', pincode: '110006', lat: 28.6690, lng: 77.2272 },
  { address: 'Anand Vihar ISBT', city: 'East Delhi', pincode: '110092', lat: 28.6462, lng: 77.3159 },
  { address: 'Karol Bagh', city: 'Central Delhi', pincode: '110005', lat: 28.6517, lng: 77.1906 },
  { address: 'Chandni Chowk', city: 'Central Delhi', pincode: '110006', lat: 28.6569, lng: 77.2310 },
  { address: 'Select Citywalk Saket', city: 'South Delhi', pincode: '110017', lat: 28.5274, lng: 77.2194 },
  { address: 'DLF Promenade Vasant Kunj', city: 'South Delhi', pincode: '110070', lat: 28.5267, lng: 77.1545 },
  { address: 'Pacific Mall Subhash Nagar', city: 'West Delhi', pincode: '110027', lat: 28.6462, lng: 77.1165 },
  { address: 'Mehrauli', city: 'South Delhi', pincode: '110030', lat: 28.5244, lng: 77.1855 },
  { address: 'Uttam Nagar', city: 'West Delhi', pincode: '110059', lat: 28.6158, lng: 77.0590 },
  { address: 'Rashtrapati Bhavan', city: 'New Delhi', pincode: '110004', lat: 28.6143, lng: 77.1993 },
];

const firstNames = ['Aarav','Aditya','Akash','Amit','Arjun','Aryan','Bhavesh','Chirag','Deepak','Dhruv',
  'Farhan','Gaurav','Hardik','Ishaan','Karan','Kunal','Manav','Mohit','Naman','Nikhil',
  'Omkar','Prateek','Rahul','Raj','Rajat','Ravi','Rohit','Rohan','Sandeep','Sanjay',
  'Shivam','Siddharth','Suresh','Tushar','Uday','Varun','Vikas','Vipul','Vishal','Yash',
  'Ananya','Anjali','Deepika','Divya','Ishita','Kavya','Kriti','Mansi','Meera','Neha',
  'Nisha','Payal','Pooja','Priya','Ritika','Sakshi','Shreya','Sneha','Sonal','Tanvi'];

const lastNames = ['Agarwal','Arora','Bansal','Bhatia','Chauhan','Chopra','Chadha','Dubey','Gandhi',
  'Goyal','Gupta','Jain','Joshi','Kapoor','Kaur','Khanna','Kumar','Malhotra','Mehta',
  'Mishra','Nanda','Pandey','Patel','Rao','Saxena','Shah','Sharma','Shukla','Singh',
  'Sinha','Srivastava','Taneja','Tiwari','Varma','Verma','Yadav','Garg','Grover','Luthra','Dhingra'];

const vehicleTypes = [
  { type: 'Auto', capacity: 3, models: ['Bajaj RE CNG','TVS King CNG','Piaggio Ape CNG'] },
  { type: 'Hatchback', capacity: 4, models: ['Maruti Swift CNG','Hyundai i20','Tata Tiago CNG','Maruti WagonR','Maruti Alto K10'] },
  { type: 'Sedan', capacity: 4, models: ['Honda City','Maruti Dzire CNG','Hyundai Verna','Toyota Etios','Maruti Ciaz'] },
  { type: 'SUV', capacity: 6, models: ['Mahindra Scorpio','Hyundai Creta','Kia Seltos','Tata Nexon','Maruti Ertiga'] },
  { type: 'Premium', capacity: 4, models: ['Mercedes E-Class','BMW 5 Series','Audi A6','Toyota Camry','Skoda Superb'] },
];

const vehicleColors = ['White','Silver','Black','Grey','Pearl White','Champagne','Maroon','Navy Blue'];
const paymentMethods = ['UPI','Card','Cash','Paytm Wallet'];
const reviewComments = {
  5: ['Excellent ride! Driver was very professional.','Amazing experience, will book again!','Super smooth ride on Delhi roads.','Driver knew all shortcuts in Delhi.','Best cab service in Delhi!','Very clean cab and courteous driver.','On time pickup, smooth drive!'],
  4: ['Good ride overall. Driver knew Delhi routes well.','Comfortable ride, slight delay due to traffic.','Good experience. AC working fine.','Nice driver, car was clean.','Overall good. Reached on time despite traffic.'],
  3: ['Average ride. Heavy traffic on Ring Road.','Driver took a longer route via Outer Ring Road.','Okay experience, cab was a bit old.','Manageable experience. Delhi traffic is tough.'],
  2: ['Driver was rude. Not happy.','Cab was not clean.','Took too long due to traffic near CP.','AC was not working properly.'],
  1: ['Very bad experience.','Driver cancelled midway.','Cab condition was terrible.','Never booking again.'],
};

const generateName = () => `${pick(firstNames)} ${pick(lastNames)}`;
const generatePhone = () => `${pick(['7','8','9'])}${Array.from({length:9},()=>rand(0,9)).join('')}`;
const generateEmail = (name, idx) => `${name.toLowerCase().replace(/ /g,'.')}${idx}@${pick(['gmail','yahoo','outlook','rediffmail'])}.com`;
const generateDelhiVehicleNumber = () => {
  const dist = rand(1,13).toString().padStart(2,'0');
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return `DL${dist}${L[rand(0,L.length-1)]}${L[rand(0,L.length-1)]}${rand(1000,9999)}`;
};
const generateDelhiLicense = (idx) => `DL${rand(1,13).toString().padStart(2,'0')}${rand(2010,2022)}${String(idx).padStart(7,'0')}`;

async function seed() {
  const conn = await pool.getConnection();
  console.log('🌱 Starting Delhi-only seed — 5000+ records...\n');

  try {
    await conn.query(`USE \`${process.env.DB_NAME}\``);

    console.log('🗑️  Clearing existing data...');
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const t of ['Reviews','Payments','Rides','Bookings','Locations','Vehicles','Drivers','Users']) {
      await conn.query(`TRUNCATE TABLE ${t}`);
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    // 1. Locations
    console.log('📍 Seeding Delhi Locations...');
    const locationRows = delhiLocations.map(l => [l.address, l.city, l.pincode, 'Delhi', l.lat, l.lng]);
    await conn.query('INSERT INTO Locations (address, city, pincode, state, lat, lng) VALUES ?', [locationRows]);
    const [locRows] = await conn.query('SELECT location_id FROM Locations');
    const locationIds = locRows.map(r => r.location_id);
    console.log(`   ✅ ${locationIds.length} Delhi locations inserted`);

    // 2. Drivers + Vehicles
    console.log('🚗 Seeding Drivers & Vehicles...');
    const driverRows = [];
    for (let i = 0; i < 60; i++) {
      const name = generateName();
      driverRows.push([name, generatePhone(), generateDelhiLicense(i+1), randFloat(3.5,5.0,2), 0]);
    }
    await conn.query('INSERT INTO Drivers (name, phone, license_no, rating, total_rides) VALUES ?', [driverRows]);
    const [drvRows] = await conn.query('SELECT driver_id FROM Drivers');
    const driverIds = drvRows.map(r => r.driver_id);

    const vehicleRows = driverIds.map((did, i) => {
      const vt = pick(vehicleTypes);
      return [did, vt.type, generateDelhiVehicleNumber(), vt.capacity, pick(vehicleColors), pick(vt.models), 'Available'];
    });
    await conn.query('INSERT INTO Vehicles (driver_id, vehicle_type, vehicle_number, capacity, color, model, status) VALUES ?', [vehicleRows]);
    console.log(`   ✅ 60 drivers + 60 vehicles inserted`);

    // 3. Users
    console.log('👤 Seeding Users...');
    const hashedPw = await bcrypt.hash('password123', 8);
    const userRows = [];
    for (let i = 0; i < 200; i++) {
      const name = generateName();
      userRows.push([name, generatePhone(), generateEmail(name, i+1), hashedPw]);
    }
    for (const chunk of chunkArray(userRows, 50)) {
      await conn.query('INSERT INTO Users (name, phone, email, password) VALUES ?', [chunk]);
    }
    const [usrRows] = await conn.query('SELECT user_id FROM Users');
    const userIds = usrRows.map(r => r.user_id);
    console.log(`   ✅ 200 users inserted (password: password123)`);

    // 4. Bookings, Rides, Payments, Reviews
    console.log('📋 Seeding Bookings, Rides, Payments & Reviews...');
    const bookingStatuses = ['Completed','Completed','Completed','Completed','Completed','Cancelled','Pending'];
    const rideStatuses    = ['Completed','Completed','Completed','Completed','Ongoing','Ongoing'];
    const paymentStatuses = ['Success','Success','Success','Success','Pending'];

    let bookingCount = 0, rideCount = 0, paymentCount = 0, reviewCount = 0;
    const TOTAL_BOOKINGS = 5200;
    const BATCH = 200;

    for (let batch = 0; batch < Math.ceil(TOTAL_BOOKINGS / BATCH); batch++) {
      const batchSize = Math.min(BATCH, TOTAL_BOOKINGS - batch * BATCH);
      const bRows = [], rRows = [], rvRows = [];

      for (let i = 0; i < batchSize; i++) {
        const userId = pick(userIds);
        const pickupId = pick(locationIds);
        let dropId = pick(locationIds);
        while (dropId === pickupId) dropId = pick(locationIds);
        bRows.push([userId, pickupId, dropId, randDate(365), pick(bookingStatuses)]);
      }

      const [bResult] = await conn.query(
        'INSERT INTO Bookings (user_id, pickup_location_id, drop_location_id, booking_time, status) VALUES ?',
        [bRows]
      );
      const firstBookingId = bResult.insertId;
      bookingCount += batchSize;

      for (let i = 0; i < batchSize; i++) {
        const bStatus = bRows[i][4];
        if (bStatus === 'Cancelled') continue;
        const driverId = pick(driverIds);
        const distance = randFloat(2.0, 35.0, 2);
        const fare     = parseFloat((distance * rand(12,18) + rand(30,60)).toFixed(2));
        const startTime = bRows[i][3];
        const rStatus  = bStatus === 'Completed' ? 'Completed' : pick(rideStatuses);
        let endTime = null;
        if (rStatus === 'Completed') {
          const st = new Date(startTime);
          st.setMinutes(st.getMinutes() + Math.ceil(distance * 3.5) + rand(5,25));
          endTime = st.toISOString().slice(0,19).replace('T',' ');
        }
        rRows.push([firstBookingId + i, driverId, startTime, endTime, distance, fare, rStatus]);
      }

      if (rRows.length > 0) {
        const [rResult] = await conn.query(
          'INSERT INTO Rides (booking_id, driver_id, start_time, end_time, distance, fare, status) VALUES ?',
          [rRows]
        );
        rideCount += rRows.length;
        const firstRideId = rResult.insertId;

        for (let i = 0; i < rRows.length; i++) {
          if (rRows[i][6] !== 'Completed') continue;
          const rideId   = firstRideId + i;
          const fare     = rRows[i][5];
          const pStatus  = pick(paymentStatuses);
          const pMethod  = pick(paymentMethods);
          const pDate    = rRows[i][3] || rRows[i][2];
          await conn.query(
            'INSERT INTO Payments (ride_id, amount, payment_method, payment_status, payment_date) VALUES (?,?,?,?,?)',
            [rideId, fare, pMethod, pStatus, pDate]
          );
          paymentCount++;

          if (pStatus === 'Success' && Math.random() < 0.70) {
            const userId  = bRows[i]?.[0] || pick(userIds);
            const rating  = pick([5,5,5,4,4,4,3,2,1]);
            const comment = pick(reviewComments[rating]);
            rvRows.push([rideId, userId, rating, comment, pDate]);
            reviewCount++;
          }
        }

        if (rvRows.length > 0) {
          await conn.query('INSERT INTO Reviews (ride_id, user_id, rating, comment, created_at) VALUES ?', [rvRows]);
        }
      }

      process.stdout.write(`\r   Progress: ${Math.min(batch * BATCH + batchSize, TOTAL_BOOKINGS)}/${TOTAL_BOOKINGS} bookings`);
    }

    console.log('\n');

    console.log('⭐ Updating driver ratings...');
    await conn.query(`
      UPDATE Drivers d SET
        rating = (SELECT COALESCE(ROUND(AVG(rv.rating),2),4.50) FROM Reviews rv JOIN Rides r ON rv.ride_id=r.ride_id WHERE r.driver_id=d.driver_id),
        total_rides = (SELECT COUNT(*) FROM Rides r2 WHERE r2.driver_id=d.driver_id AND r2.status='Completed')
    `);
    await conn.query("UPDATE Vehicles SET status='Available'");

    console.log('\n🎉 Delhi Seeding Complete!\n');
    console.log('┌──────────────────────────────────────────┐');
    console.log('│       CabBookingDelhi — DB SUMMARY       │');
    console.log('├──────────────────────────────────────────┤');
    console.log(`│  Locations (Delhi only)  : ${String(locationIds.length).padStart(5,' ')}         │`);
    console.log(`│  Drivers (DL plates)     : ${String(60).padStart(5,' ')}         │`);
    console.log(`│  Vehicles                : ${String(60).padStart(5,' ')}         │`);
    console.log(`│  Users                   : ${String(userIds.length).padStart(5,' ')}         │`);
    console.log(`│  Bookings                : ${String(bookingCount).padStart(5,' ')}         │`);
    console.log(`│  Rides                   : ${String(rideCount).padStart(5,' ')}         │`);
    console.log(`│  Payments                : ${String(paymentCount).padStart(5,' ')}         │`);
    console.log(`│  Reviews                 : ${String(reviewCount).padStart(5,' ')}         │`);
    console.log('└──────────────────────────────────────────┘');
    console.log('\n🔑 Login password for all users: password123');
    console.log('📌 Get email: SELECT email FROM Users LIMIT 5;\n');

  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    throw err;
  } finally {
    conn.release();
    await pool.end();
  }
}

seed().catch(console.error);

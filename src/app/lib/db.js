// lib/db.js
import mysql from 'mysql2/promise';

const db = mysql.createPool({
  host: 'localhost',
  user: 'hospital_admin',
  password: 'secureP@ssw0rd!',
  database: 'hospital_management',
});

export default db;

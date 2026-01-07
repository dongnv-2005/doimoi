const mysql = require('mysql2/promise');
require('dotenv').config();

const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'device_marketplace',
    waitForConnections: true,
    connectionLimit: 10
});

db.getConnection().then(() => console.log("✅ Database Connected!")).catch(err => console.log("❌ DB Error:", err));

module.exports = db;
const { Pool } = require('pg');
require('dotenv').config();

console.log('📁 Loading database configuration...');
console.log('DB_NAME:', process.env.DB_NAME);

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT),
});

pool.connect((err, client, release) => {
    if (err) {
        console.error('❌ Database error:', err.message);
        console.error('💡 Make sure PostgreSQL is running and credentials are correct');
    } else {
        console.log('✅ Database connected to:', process.env.DB_NAME);
        release();
    }
});

module.exports = { pool };

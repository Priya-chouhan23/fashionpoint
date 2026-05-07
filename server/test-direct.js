const { Pool } = require('pg');

// Hardcoded test (remove after testing)
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'priya@1811',
    port: 5432,
});

pool.connect((err, client, release) => {
    if (err) {
        console.error('❌ Error:', err.message);
    } else {
        console.log('✅ Connected successfully with hardcoded password!');
        release();
    }
    process.exit();
});

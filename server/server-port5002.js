const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = 5002;

// ============= ADDED CORS HEADERS (FIX) =============
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Cross-Origin-Resource-Policy', 'cross-origin');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});
// ============= END OF CORS FIX =============

// CORS
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5001'],
    credentials: true
}));
app.use(express.json());

// Database connection
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'user_gallery_db',
    password: 'priya@1811',
    port: 5432,
});

// Test database
pool.connect((err) => {
    if (err) console.error('❌ DB Error:', err.message);
    else console.log('✅ Database connected');
});

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is working on port 5002!', timestamp: new Date() });
});

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'FashionPoint API is running!',
        version: '1.0.0',
        endpoints: {
            test: '/api/test',
            products: '/api/products',
            category: '/api/products/category/:gender/:category',
            webhook: '/api/payment/webhook'
        }
    });
});

// Get all products
app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
        const products = result.rows.map(p => ({
            ...p,
            images: p.image_url ? [p.image_url] : ['https://via.placeholder.com/400']
        }));
        res.json({ success: true, products });
    } catch (error) {
        console.error('Products error:', error);
        res.json({ success: true, products: [] });
    }
});

// Category products endpoint
app.get('/api/products/category/:gender/:category', async (req, res) => {
    try {
        const { gender, category } = req.params;
        
        console.log(`Fetching products for: ${gender} - ${category}`);
        
        const result = await pool.query(
            'SELECT * FROM products WHERE LOWER(gender) = LOWER($1) AND LOWER(category) = LOWER($2) ORDER BY created_at DESC',
            [gender, category]
        );
        
        const products = result.rows.map(p => ({
            ...p,
            images: p.image_url ? [p.image_url] : ['https://via.placeholder.com/400']
        }));
        
        console.log(`Found ${products.length} products`);
        res.json({ success: true, products });
    } catch (error) {
        console.error('Category error:', error);
        res.json({ success: true, products: [] });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`📍 Test: http://localhost:${PORT}/api/test`);
});
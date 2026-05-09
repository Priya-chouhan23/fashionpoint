const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = 5002;  // Changed to 5002

// CORS
app.use(cors({
    origin: ['http://localhost:5001', 'http://localhost:3000', 'http://127.0.0.1:5001'],
    credentials: true
}));
app.use(express.json());

// Database
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'user_gallery_db',
    password: 'priya@1811',
    port: 5432,
});

pool.connect((err) => {
    if (err) console.error('❌ DB Error:', err.message);
    else console.log('✅ Database connected');
});

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is working on port 5002!', timestamp: new Date() });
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
        res.json({ success: true, products: [] });
    }
});

// Category products
app.get('/api/products/category/:gender/:category', async (req, res) => {
    try {
        const { gender, category } = req.params;
        
        const genderMap = {
            'women': 'Women',
            'men': 'Men',
            'kids': 'Kids',
            'girls': 'Girls',
            'boys': 'Boys'
        };
        
        const categoryMap = {
            'dresses-tunics': 'Dresses & Tunics',
            'tops-kurtis': 'Tops & Kurtis',
            'kurtis-suits': 'Kurtis & Suits',
            'shirts-jeans': 'Shirts & Jeans',
            'tshirts-shorts': 'T-Shirts & Shorts',
            'kurtas-pajama': 'Kurtas & Pajama'
        };
        
        const dbGender = genderMap[gender];
        const dbCategory = categoryMap[category];
        
        let query = 'SELECT * FROM products WHERE 1=1';
        let params = [];
        
        if (dbGender) {
            params.push(dbGender);
            query += ` AND gender = $${params.length}`;
        }
        
        if (dbCategory) {
            params.push(dbCategory);
            query += ` AND category = $${params.length}`;
        }
        
        query += ' ORDER BY created_at DESC';
        
        const result = await pool.query(query, params);
        const products = result.rows.map(p => ({
            id: p.id,
            name: p.name,
            brand: p.brand,
            price: parseFloat(p.price),
            discounted_price: p.discounted_price ? parseFloat(p.discounted_price) : null,
            rating: parseFloat(p.rating),
            images: p.image_url ? [p.image_url] : ['https://via.placeholder.com/400']
        }));
        
        res.json({ success: true, products });
    } catch (error) {
        res.json({ success: true, products: [] });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`📍 Test: http://localhost:${PORT}/api/test`);
});

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Pool } = require('pg');

const app = express();
const PORT = 5000;

// ============= CORS - Allow both ports =============
app.use((req, res, next) => {
    const allowedOrigins = ['http://localhost:3000', 'http://localhost:5001', 'http://127.0.0.1:3000', 'http://127.0.0.1:5001'];
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
        res.header('Access-Control-Allow-Origin', origin);
    }
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Uploads folder
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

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
    if (err) console.error('❌ DB error:', err.message);
    else console.log('✅ Database connected');
});

// Serve static uploads
app.use('/uploads', express.static(uploadDir));

// Test endpoint
app.get('/api/test', (req, res) => {
    res.json({ message: 'Server is running! CORS enabled for port 5001' });
});

// ============= PRODUCTS API =============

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
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get products by category
app.get('/api/products/category/:gender/:category', async (req, res) => {
    try {
        const { gender, category } = req.params;
        
        console.log('Category request:', { gender, category });
        
        // Map URL parameters to database values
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
        
        const dbGender = genderMap[gender.toLowerCase()];
        const dbCategory = categoryMap[category.toLowerCase()];
        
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
            rating_count: p.rating_count,
            gender: p.gender,
            category: p.category,
            images: p.image_url ? [p.image_url] : ['https://via.placeholder.com/400']
        }));
        
        console.log('Found products:', products.length);
        res.json({ success: true, products });
        
    } catch (error) {
        console.error('Category error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Server on http://localhost:${PORT}`);
    console.log(`📍 Frontend should connect from http://localhost:5001`);
});

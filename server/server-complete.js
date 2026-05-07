const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Pool } = require('pg');

const app = express();

// CORS
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Database
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'priya@1811',
    port: 5432,
});

// Serve uploaded files
app.use('/uploads', express.static(uploadDir));

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is running!' });
});

// Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const result = await pool.query(
            'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
            [name, email, password]
        );
        res.json({
            success: true,
            message: 'Registration successful!',
            token: 'token_' + Date.now(),
            user: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1 AND password = $2', [email, password]);
        if (result.rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        res.json({
            success: true,
            message: 'Login successful!',
            token: 'token_' + Date.now(),
            user: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// IMAGE UPLOAD - This is what you need!
app.post('/api/images/upload', upload.single('image'), async (req, res) => {
    try {
        console.log('📸 Upload request received');
        
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        
        const { title, description } = req.body;
        const token = req.headers.authorization?.split(' ')[1];
        
        // Get user ID from token (simplified)
        const userId = 1; // For testing, get actual user ID
        const imageUrl = `/uploads/${req.file.filename}`;
        
        const result = await pool.query(
            'INSERT INTO images (id, user_id, title, description, image_url) VALUES (gen_random_uuid(), $1, $2, $3, $4) RETURNING *',
            [userId, title || 'Untitled', description || '', imageUrl]
        );
        
        console.log('✅ Image saved:', req.file.filename);
        
        res.json({
            success: true,
            message: 'Image uploaded successfully!',
            image: result.rows[0]
        });
        
    } catch (error) {
        console.error('❌ Upload error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get user images
app.get('/api/images/user-images', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM images ORDER BY created_at DESC');
        res.json({ success: true, images: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`\n✅ Server running on http://localhost:${PORT}`);
    console.log(`📁 Uploads folder: ${uploadDir}`);
});

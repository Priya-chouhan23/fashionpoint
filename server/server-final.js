const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Pool } = require('pg');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Uploads folder
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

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
    res.json({ message: 'Server is running!' });
});

// Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const result = await pool.query(
            'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
            [name, email, password]
        );
        res.json({ success: true, message: 'Registration successful', token: 'token_' + result.rows[0].id, user: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1 AND password = $2', [email, password]);
        if (result.rows.length === 0) return res.status(401).json({ success: false, message: 'Invalid credentials' });
        res.json({ success: true, message: 'Login successful', token: 'token_' + result.rows[0].id, user: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Upload image
app.post('/api/images/upload', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'No file' });
        
        let userId = 1;
        const authHeader = req.headers.authorization;
        if (authHeader) {
            const token = authHeader.split(' ')[1];
            const match = token.match(/token_(\d+)/);
            if (match) userId = parseInt(match[1]);
        }
        
        const { title, description } = req.body;
        const imageUrl = `/uploads/${req.file.filename}`;
        
        const result = await pool.query(
            'INSERT INTO images (id, user_id, title, description, image_url, likes, comment_count, download_count) VALUES (gen_random_uuid(), $1, $2, $3, $4, 0, 0, 0) RETURNING *',
            [userId, title || 'Untitled', description || '', imageUrl]
        );
        
        res.json({ success: true, message: 'Image uploaded!', image: result.rows[0] });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get user images
app.get('/api/images/user-images', async (req, res) => {
    try {
        let userId = 1;
        const authHeader = req.headers.authorization;
        if (authHeader) {
            const token = authHeader.split(' ')[1];
            const match = token.match(/token_(\d+)/);
            if (match) userId = parseInt(match[1]);
        }
        
        const result = await pool.query('SELECT * FROM images WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
        res.json({ success: true, images: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Like image
app.post('/api/images/like/:imageId', async (req, res) => {
    try {
        const { imageId } = req.params;
        const result = await pool.query('UPDATE images SET likes = likes + 1 WHERE id = $1 RETURNING likes', [imageId]);
        res.json({ success: true, likes: result.rows[0].likes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// DOWNLOAD IMAGE - Working
app.get('/api/images/download/:imageId', async (req, res) => {
    try {
        const { imageId } = req.params;
        console.log('📥 Download:', imageId);
        
        // Get image info
        const result = await pool.query('SELECT image_url, title FROM images WHERE id = $1', [imageId]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Image not found' });
        
        const image = result.rows[0];
        const filePath = path.join(__dirname, image.image_url);
        
        if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found' });
        
        // Update download count
        await pool.query('UPDATE images SET download_count = download_count + 1 WHERE id = $1', [imageId]);
        console.log('✅ Download count updated');
        
        res.download(filePath, `${image.title || 'image'}.jpg`);
    } catch (error) {
        console.error('Download error:', error);
        res.status(500).json({ message: error.message });
    }
});

// ADD COMMENT - Working
app.post('/api/images/:imageId/comments', async (req, res) => {
    try {
        const { imageId } = req.params;
        const { comment } = req.body;
        
        console.log('💬 Adding comment to:', imageId);
        
        // Get user ID
        let userId = 1;
        const authHeader = req.headers.authorization;
        if (authHeader) {
            const token = authHeader.split(' ')[1];
            const match = token.match(/token_(\d+)/);
            if (match) userId = parseInt(match[1]);
        }
        
        // Add comment
        await pool.query(
            'INSERT INTO comments (image_id, user_id, comment) VALUES ($1, $2, $3)',
            [imageId, userId, comment]
        );
        
        // Update comment count
        await pool.query('UPDATE images SET comment_count = comment_count + 1 WHERE id = $1', [imageId]);
        
        // Get updated count
        const countResult = await pool.query('SELECT comment_count FROM images WHERE id = $1', [imageId]);
        const userResult = await pool.query('SELECT name FROM users WHERE id = $1', [userId]);
        
        console.log('✅ Comment added, new count:', countResult.rows[0].comment_count);
        
        res.json({
            success: true,
            message: 'Comment added',
            totalComments: countResult.rows[0].comment_count,
            comment: {
                id: Date.now(),
                user_name: userResult.rows[0]?.name || 'User',
                comment: comment,
                created_at: new Date()
            }
        });
    } catch (error) {
        console.error('Comment error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET COMMENTS
app.get('/api/images/:imageId/comments', async (req, res) => {
    try {
        const { imageId } = req.params;
        
        const result = await pool.query(
            'SELECT c.*, u.name as user_name FROM comments c JOIN users u ON c.user_id = u.id WHERE c.image_id = $1 ORDER BY c.created_at DESC',
            [imageId]
        );
        
        res.json({ success: true, comments: result.rows, totalComments: result.rows.length });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// DELETE COMMENT - Working
app.delete('/api/comments/:commentId', async (req, res) => {
    try {
        const { commentId } = req.params;
        console.log('🗑️ Deleting comment:', commentId);
        
        // Get image_id before deleting
        const comment = await pool.query('SELECT image_id FROM comments WHERE id = $1', [commentId]);
        
        if (comment.rows.length > 0) {
            const imageId = comment.rows[0].image_id;
            
            // Delete comment
            await pool.query('DELETE FROM comments WHERE id = $1', [commentId]);
            
            // Decrease comment count
            await pool.query('UPDATE images SET comment_count = comment_count - 1 WHERE id = $1', [imageId]);
            
            console.log('✅ Comment deleted, count decreased');
        }
        
        res.json({ success: true, message: 'Comment deleted' });
    } catch (error) {
        console.error('Delete comment error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Update image details
app.put('/api/images/:imageId', async (req, res) => {
    try {
        const { imageId } = req.params;
        const { title, description } = req.body;
        const result = await pool.query('UPDATE images SET title = $1, description = $2 WHERE id = $3 RETURNING *', [title, description, imageId]);
        res.json({ success: true, image: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Replace image
app.put('/api/images/update-image/:imageId', upload.single('image'), async (req, res) => {
    try {
        const { imageId } = req.params;
        const existing = await pool.query('SELECT image_url FROM images WHERE id = $1', [imageId]);
        
        if (existing.rows.length > 0) {
            const oldFilePath = path.join(__dirname, existing.rows[0].image_url);
            if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
        }
        
        const newImageUrl = `/uploads/${req.file.filename}`;
        const { title, description } = req.body;
        const result = await pool.query('UPDATE images SET image_url = $1, title = $2, description = $3 WHERE id = $4 RETURNING *', [newImageUrl, title, description, imageId]);
        
        res.json({ success: true, image: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete image
app.delete('/api/images/:imageId', async (req, res) => {
    try {
        const { imageId } = req.params;
        
        // Get image path
        const image = await pool.query('SELECT image_url FROM images WHERE id = $1', [imageId]);
        if (image.rows.length > 0) {
            const filePath = path.join(__dirname, image.rows[0].image_url);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
        
        // Comments will be deleted automatically due to CASCADE
        await pool.query('DELETE FROM images WHERE id = $1', [imageId]);
        
        res.json({ success: true, message: 'Image deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
// ============= PRODUCT API ENDPOINTS =============

// Get all products with filters
app.get('/api/products', async (req, res) => {
    try {
        const { category, gender, minPrice, maxPrice, sort } = req.query;
        
        let query = `
            SELECT p.*, 
                   COALESCE(AVG(r.rating), 0) as rating,
                   COUNT(r.id) as rating_count,
                   (SELECT json_agg(pi.image_url) FROM product_images pi WHERE pi.product_id = p.id) as images
            FROM products p
            LEFT JOIN reviews r ON p.id = r.product_id
            WHERE 1=1
        `;
        const params = [];
        
        if (category) {
            params.push(category);
            query += ` AND p.category_id = $${params.length}`;
        }
        
        if (gender) {
            params.push(gender);
            query += ` AND p.gender = $${params.length}`;
        }
        
        if (minPrice) {
            params.push(minPrice);
            query += ` AND (p.discounted_price COALESCE p.price) >= $${params.length}`;
        }
        
        if (maxPrice) {
            params.push(maxPrice);
            query += ` AND (p.discounted_price COALESCE p.price) <= $${params.length}`;
        }
        
        query += ` GROUP BY p.id ORDER BY p.created_at DESC`;
        
        const result = await pool.query(query, params);
        
        res.json({ success: true, products: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get single product
app.get('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const productResult = await pool.query(
            `SELECT p.*, 
                    COALESCE(AVG(r.rating), 0) as rating,
                    COUNT(r.id) as rating_count
             FROM products p
             LEFT JOIN reviews r ON p.id = r.product_id
             WHERE p.id = $1
             GROUP BY p.id`,
            [id]
        );
        
        if (productResult.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        
        const imagesResult = await pool.query(
            'SELECT image_url FROM product_images WHERE product_id = $1',
            [id]
        );
        
        const attributesResult = await pool.query(
            'SELECT attribute_name, attribute_value FROM product_attributes WHERE product_id = $1',
            [id]
        );
        
        const product = productResult.rows[0];
        product.images = imagesResult.rows.map(row => row.image_url);
        product.attributes = attributesResult.rows;
        
        res.json({ success: true, product });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Add to cart
app.post('/api/cart', async (req, res) => {
    try {
        const { productId, quantity, size, color } = req.body;
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ success: false, message: 'Please login' });
        }
        
        const match = token.match(/token_(\d+)/);
        const userId = match ? parseInt(match[1]) : 1;
        
        await pool.query(
            `INSERT INTO cart (user_id, product_id, quantity, size_id, color_id) 
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (user_id, product_id) 
             DO UPDATE SET quantity = cart.quantity + $3`,
            [userId, productId, quantity, size, color]
        );
        
        res.json({ success: true, message: 'Added to cart' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get cart items
app.get('/api/cart', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const match = token?.match(/token_(\d+)/);
        const userId = match ? parseInt(match[1]) : 1;
        
        const result = await pool.query(
            `SELECT c.*, p.name, p.price, p.discounted_price, p.images 
             FROM cart c
             JOIN products p ON c.product_id = p.id
             WHERE c.user_id = $1`,
            [userId]
        );
        
        res.json({ success: true, cart: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`\n✅ Server running on http://localhost:${PORT}`);
    console.log(`📁 Uploads folder: ${uploadDir}\n`);
});

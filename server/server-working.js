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
    console.log('📁 Created uploads folder');
}

// Configure multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only images are allowed'));
        }
    }
});

// Database connection
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'priya@1811',
    port: 5432,
});

// Test database
pool.connect((err) => {
    if (err) {
        console.error('❌ Database error:', err.message);
    } else {
        console.log('✅ Database connected');
    }
});

// Serve static files
app.use('/uploads', express.static(uploadDir));

// Test endpoint
app.get('/api/test', (req, res) => {
    res.json({ message: 'Server is running!' });
});

// Register endpoint
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const result = await pool.query(
            'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
            [name, email, password]
        );
        res.json({
            success: true,
            message: 'Registration successful',
            token: 'token_' + Date.now(),
            user: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1 AND password = $2', [email, password]);
        if (result.rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        res.json({
            success: true,
            message: 'Login successful',
            token: 'token_' + Date.now(),
            user: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============= IMPORTANT: IMAGE UPLOAD ENDPOINT =============
app.post('/api/images/upload', upload.single('image'), async (req, res) => {
    console.log('📸 Upload request received');
    
    try {
        // Check if file was uploaded
        if (!req.file) {
            console.log('❌ No file in request');
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        console.log('📁 File saved:', req.file.filename);
        console.log('📏 File size:', req.file.size);
        console.log('📝 Title:', req.body.title);
        console.log('📝 Description:', req.body.description);

        const { title, description } = req.body;
        const imageUrl = `/uploads/${req.file.filename}`;
        
        // Get user ID from token (simplified - use user_id=1 for testing)
        const userId = 1;
        
        // Insert into database
        const result = await pool.query(
            `INSERT INTO images (id, user_id, title, description, image_url, likes) 
             VALUES (gen_random_uuid(), $1, $2, $3, $4, 0) 
             RETURNING *`,
            [userId, title || 'Untitled', description || '', imageUrl]
        );
        
        console.log('✅ Image saved to database');
        console.log('🆔 Image ID:', result.rows[0].id);
        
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

// Get user images endpoint
app.get('/api/images/user-images', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM images ORDER BY created_at DESC');
        console.log(`📸 Found ${result.rows.length} images`);
        res.json({ success: true, images: result.rows });
    } catch (error) {
        console.error('❌ Error fetching images:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Like endpoint
app.post('/api/images/like/:imageId', async (req, res) => {
    try {
        const { imageId } = req.params;
        const result = await pool.query(
            'UPDATE images SET likes = likes + 1 WHERE id = $1 RETURNING likes',
            [imageId]
        );
        res.json({ success: true, likes: result.rows[0]?.likes || 0 });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete endpoint
app.delete('/api/images/:imageId', async (req, res) => {
    try {
        const { imageId } = req.params;
        
        // Get image URL to delete file
        const imageResult = await pool.query('SELECT image_url FROM images WHERE id = $1', [imageId]);
        if (imageResult.rows.length > 0) {
            const filePath = path.join(__dirname, imageResult.rows[0].image_url);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log('🗑️ Deleted file:', filePath);
            }
        }
        
        await pool.query('DELETE FROM images WHERE id = $1', [imageId]);
        res.json({ success: true, message: 'Image deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
// Update image (edit title and description)
app.put('/api/images/:imageId', async (req, res) => {
    try {
        const { imageId } = req.params;
        const { title, description } = req.body;
        
        const result = await pool.query(
            'UPDATE images SET title = $1, description = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
            [title, description, imageId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Image not found' });
        }
        
        res.json({ success: true, message: 'Image updated successfully!', image: result.rows[0] });
    } catch (error) {
        console.error('Update error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
});
// Replace/Update existing image (upload new image to replace old one)
app.put('/api/images/update-image/:imageId', upload.single('image'), async (req, res) => {
    console.log('🔄 Update image request received');
    
    try {
        const { imageId } = req.params;
        
        // Check if image exists
        const existingImage = await pool.query('SELECT * FROM images WHERE id = $1', [imageId]);
        
        if (existingImage.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Image not found' });
        }
        
        const oldImage = existingImage.rows[0];
        
        // If new file uploaded, replace it
        if (req.file) {
            // Delete old file from uploads folder
            const oldFilePath = path.join(__dirname, oldImage.image_url);
            if (fs.existsSync(oldFilePath)) {
                fs.unlinkSync(oldFilePath);
                console.log('🗑️ Deleted old file:', oldImage.image_url);
            }
            
            // Save new file
            const newImageUrl = `/uploads/${req.file.filename}`;
            const { title, description } = req.body;
            
            // Update database with new image URL
            const result = await pool.query(
                `UPDATE images 
                 SET image_url = $1, 
                     title = $2, 
                     description = $3, 
                     updated_at = CURRENT_TIMESTAMP 
                 WHERE id = $4 
                 RETURNING *`,
                [newImageUrl, title || oldImage.title, description || oldImage.description, imageId]
            );
            
            console.log('✅ Image replaced successfully');
            
            res.json({
                success: true,
                message: 'Image updated successfully!',
                image: result.rows[0]
            });
        } else {
            // If no new file, just update title/description
            const { title, description } = req.body;
            const result = await pool.query(
                `UPDATE images 
                 SET title = $1, 
                     description = $2, 
                     updated_at = CURRENT_TIMESTAMP 
                 WHERE id = $3 
                 RETURNING *`,
                [title, description, imageId]
            );
            
            res.json({
                success: true,
                message: 'Image details updated!',
                image: result.rows[0]
            });
        }
        
    } catch (error) {
        console.error('❌ Update error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
});

// ============= COMMENT SYSTEM ENDPOINTS =============

// Add comment to an image
app.post('/api/images/:imageId/comments', async (req, res) => {
    try {
        const { imageId } = req.params;
        const { comment } = req.body;
        
        // Get user ID from token
        const authHeader = req.headers.authorization;
        let userId = 1;
        
        if (authHeader) {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.decode(token);
            if (decoded && decoded.id) {
                userId = decoded.id;
            }
        }
        
        // Check if image exists
        const imageExists = await pool.query('SELECT id FROM images WHERE id = $1', [imageId]);
        if (imageExists.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Image not found' });
        }
        
        // Insert comment
        const result = await pool.query(
            `INSERT INTO comments (image_id, user_id, comment) 
             VALUES ($1, $2, $3) 
             RETURNING *`,
            [imageId, userId, comment]
        );
        
        // Get user name for the comment
        const userResult = await pool.query('SELECT name FROM users WHERE id = $1', [userId]);
        
        console.log('💬 Comment added for image:', imageId);
        
        res.json({
            success: true,
            message: 'Comment added successfully',
            comment: {
                ...result.rows[0],
                user_name: userResult.rows[0]?.name || 'User'
            }
        });
        
    } catch (error) {
        console.error('❌ Comment error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get all comments for an image
app.get('/api/images/:imageId/comments', async (req, res) => {
    try {
        const { imageId } = req.params;
        
        const result = await pool.query(
            `SELECT c.*, u.name as user_name 
             FROM comments c
             JOIN users u ON c.user_id = u.id
             WHERE c.image_id = $1 
             ORDER BY c.created_at DESC`,
            [imageId]
        );
        
        // Get comment count
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM comments WHERE image_id = $1',
            [imageId]
        );
        
        res.json({
            success: true,
            comments: result.rows,
            totalComments: parseInt(countResult.rows[0].count)
        });
        
    } catch (error) {
        console.error('❌ Fetch comments error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete a comment
app.delete('/api/comments/:commentId', async (req, res) => {
    try {
        const { commentId } = req.params;
        
        // Get user from token
        const authHeader = req.headers.authorization;
        let userId = 1;
        
        if (authHeader) {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.decode(token);
            if (decoded && decoded.id) {
                userId = decoded.id;
            }
        }
        
        // Check if comment belongs to user
        const commentCheck = await pool.query(
            'SELECT user_id FROM comments WHERE id = $1',
            [commentId]
        );
        
        if (commentCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Comment not found' });
        }
        
        if (commentCheck.rows[0].user_id !== userId) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }
        
        await pool.query('DELETE FROM comments WHERE id = $1', [commentId]);
        
        res.json({
            success: true,
            message: 'Comment deleted successfully'
        });
        
    } catch (error) {
        console.error('❌ Delete comment error:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
});
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`\n✅ Server running on http://localhost:${PORT}`);
    console.log(`📁 Uploads folder: ${uploadDir}`);
    console.log(`🧪 Test: http://localhost:${PORT}/api/test\n`);
});

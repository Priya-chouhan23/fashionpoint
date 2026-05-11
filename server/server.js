const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const paymentRoutes = require('./routes/payment');

dotenv.config();

const app = express();

// CORS configuration - Allow frontend to connect
app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Add this with your other app.use statements
app.use('/api/payment', paymentRoutes);
// Routes
const authRoutes = require('./routes/auth');
const imageRoutes = require('./routes/images');

app.use('/api/auth', authRoutes);
app.use('/api/images', imageRoutes);

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is running!', cors: 'enabled' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`🔗 CORS enabled for http://localhost:3000`);
});

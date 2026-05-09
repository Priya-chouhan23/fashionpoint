import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import Register from './pages/Register';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import CategoryPage from './pages/CategoryPage';
import Navbar from './components/Layout/Navbar';
import './index.css';

function App() {
    return (
        <Router>
            <Toaster 
                position="top-right"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: '#1A1A2E',
                        color: '#fff',
                        borderRadius: '10px',
                    },
                }}
            />
            <Navbar />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/category/:gender/:category" element={<CategoryPage />} />
                <Route path="/" element={<Navigate to="/shop" />} />
            </Routes>
        </Router>
    );
}

export default App;

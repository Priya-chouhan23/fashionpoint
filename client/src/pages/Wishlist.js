import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHeart, FaTrash, FaShoppingCart, FaArrowLeft } from 'react-icons/fa';
import toast from 'react-hot-toast';

const Wishlist = () => {
    const [wishlistItems, setWishlistItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        loadWishlist();
    }, []);

    const loadWishlist = () => {
        try {
            const saved = localStorage.getItem('wishlist');
            console.log('Loading wishlist from localStorage:', saved);
            
            if (saved && saved !== 'undefined' && saved !== 'null') {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) {
                    setWishlistItems(parsed);
                    console.log('Wishlist loaded with', parsed.length, 'items');
                } else {
                    setWishlistItems([]);
                }
            } else {
                setWishlistItems([]);
                console.log('No wishlist found');
            }
        } catch (error) {
            console.error('Error loading wishlist:', error);
            setWishlistItems([]);
        } finally {
            setLoading(false);
        }
    };

    const removeFromWishlist = (productId, productName) => {
        const updatedWishlist = wishlistItems.filter(item => item.id !== productId);
        localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
        setWishlistItems(updatedWishlist);
        toast.success(`${productName} removed from wishlist`);
    };

    const addToCart = (product) => {
        let cart = [];
        const savedCart = localStorage.getItem('cart');
        if (savedCart && savedCart !== 'undefined') {
            try {
                cart = JSON.parse(savedCart);
                if (!Array.isArray(cart)) cart = [];
            } catch(e) {
                cart = [];
            }
        }
        
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        toast.success(`${product.name} added to cart!`);
        
        // Optional: Remove from wishlist after adding to cart
        // removeFromWishlist(product.id, product.name);
    };

    const clearAllWishlist = () => {
        if (window.confirm('Are you sure you want to clear your entire wishlist?')) {
            localStorage.setItem('wishlist', JSON.stringify([]));
            setWishlistItems([]);
            toast.success('Wishlist cleared');
        }
    };

    if (loading) {
        return (
            <div style={{ padding: '100px', textAlign: 'center' }}>
                Loading wishlist...
            </div>
        );
    }

    if (wishlistItems.length === 0) {
        return (
            <div style={{ maxWidth: '600px', margin: '0 auto', padding: '100px 20px', textAlign: 'center' }}>
                <FaHeart size={80} color="#ddd" />
                <h2 style={{ marginTop: '20px' }}>Your wishlist is empty</h2>
                <p style={{ color: '#666', marginTop: '10px' }}>Save your favorite items here</p>
                <button
                    onClick={() => navigate('/shop')}
                    style={{
                        marginTop: '30px',
                        padding: '12px 30px',
                        background: '#6C63FF',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '16px'
                    }}
                >
                    Start Shopping
                </button>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '100px 20px 40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
                <div>
                    <button 
                        onClick={() => navigate('/shop')}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: '#666', marginBottom: '10px' }}
                    >
                        <FaArrowLeft /> Back to Shop
                    </button>
                    <h1 style={{ fontSize: '28px', margin: 0 }}>My Wishlist</h1>
                    <p style={{ color: '#666', marginTop: '5px' }}>{wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'}</p>
                </div>
                
                <button
                    onClick={clearAllWishlist}
                    style={{
                        padding: '10px 20px',
                        background: '#FF476C',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer'
                    }}
                >
                    Clear All
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {wishlistItems.map((item) => (
                    <div key={item.id} style={{ 
                        display: 'flex', 
                        gap: '20px', 
                        padding: '20px', 
                        background: 'white', 
                        borderRadius: '12px', 
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        alignItems: 'center',
                        flexWrap: 'wrap'
                    }}>
                        <img 
                            src={item.images?.[0] || 'https://via.placeholder.com/100'} 
                            alt={item.name} 
                            style={{ width: '100px', height: '120px', objectFit: 'cover', borderRadius: '8px' }}
                            onError={(e) => e.target.src = 'https://via.placeholder.com/100'}
                        />
                        <div style={{ flex: 1 }}>
                            <h3 style={{ marginBottom: '5px' }}>{item.name}</h3>
                            <p style={{ color: '#666', fontSize: '14px', marginBottom: '5px' }}>{item.brand || 'Fashion Hub'}</p>
                            <div style={{ marginTop: '10px' }}>
                                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#333' }}>
                                    ₹{item.discounted_price || item.price}
                                </span>
                                {item.discounted_price && (
                                    <span style={{ fontSize: '14px', color: '#999', textDecoration: 'line-through', marginLeft: '10px' }}>
                                        ₹{item.price}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                onClick={() => addToCart(item)}
                                style={{
                                    padding: '10px 18px',
                                    background: '#6C63FF',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                <FaShoppingCart /> Add to Cart
                            </button>
                            <button
                                onClick={() => removeFromWishlist(item.id, item.name)}
                                style={{
                                    padding: '10px 18px',
                                    background: '#FF476C',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                <FaTrash /> Remove
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Wishlist;
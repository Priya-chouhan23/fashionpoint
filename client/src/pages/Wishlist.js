import React, { useState, useEffect } from 'react';
import { FaHeart, FaTrash, FaShoppingCart, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Wishlist = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        loadWishlist();
    }, []);

    const loadWishlist = () => {
        try {
            const saved = localStorage.getItem('wishlist');
            console.log('Loading wishlist from storage:', saved);
            
            if (saved && saved !== 'undefined') {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) {
                    setItems(parsed);
                    console.log('Loaded', parsed.length, 'items');
                } else {
                    setItems([]);
                }
            } else {
                setItems([]);
            }
        } catch (error) {
            console.error('Error loading wishlist:', error);
            setItems([]);
        }
        setLoading(false);
    };

    const removeItem = (id, name) => {
        const updated = items.filter(item => item.id !== id);
        localStorage.setItem('wishlist', JSON.stringify(updated));
        setItems(updated);
        toast.success(`${name} removed from wishlist`);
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
        // removeItem(product.id, product.name);
    };

    const addAllToCart = () => {
        if (items.length === 0) {
            toast.error('Wishlist is empty');
            return;
        }
        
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
        
        items.forEach(product => {
            const existing = cart.find(item => item.id === product.id);
            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({ ...product, quantity: 1 });
            }
        });
        
        localStorage.setItem('cart', JSON.stringify(cart));
        toast.success(`Added ${items.length} items to cart!`);
    };

    const clearAll = () => {
        if (window.confirm('Remove all items from wishlist?')) {
            localStorage.setItem('wishlist', JSON.stringify([]));
            setItems([]);
            toast.success('Wishlist cleared');
        }
    };

    if (loading) {
        return <div style={{ padding: '100px', textAlign: 'center' }}>Loading...</div>;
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
                    <p style={{ color: '#666', marginTop: '5px' }}>{items.length} {items.length === 1 ? 'item' : 'items'}</p>
                </div>
                
                {items.length > 0 && (
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            onClick={addAllToCart}
                            style={{
                                padding: '10px 20px',
                                background: '#6C63FF',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer'
                            }}
                        >
                            <FaShoppingCart /> Add All to Cart
                        </button>
                        <button
                            onClick={clearAll}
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
                )}
            </div>

            {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px', background: '#fafafa', borderRadius: '16px' }}>
                    <FaHeart size={80} color="#ddd" />
                    <h2 style={{ marginTop: '20px' }}>Your wishlist is empty</h2>
                    <p style={{ color: '#666', marginTop: '10px' }}>Save your favorite items here</p>
                    <button
                        onClick={() => navigate('/shop')}
                        style={{
                            marginTop: '20px',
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
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {items.map((item) => (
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
                                <p style={{ color: '#666', fontSize: '14px' }}>{item.brand || 'Fashion Hub'}</p>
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
                                    onClick={() => removeItem(item.id, item.name)}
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
            )}
        </div>
    );
};

export default Wishlist;

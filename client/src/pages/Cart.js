import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaTrash, FaPlus, FaMinus, FaShoppingBag } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Cart = () => {
    const [cartItems, setCartItems] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        loadCart();
    }, []);

    const loadCart = () => {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCartItems(cart);
    };

    const updateQuantity = (productId, change) => {
        const updated = cartItems.map(item => {
            if (item.id === productId) {
                const newQuantity = item.quantity + change;
                if (newQuantity >= 1) {
                    return { ...item, quantity: newQuantity };
                }
            }
            return item;
        }).filter(item => item.quantity >= 1);
        
        localStorage.setItem('cart', JSON.stringify(updated));
        setCartItems(updated);
        toast.success('Cart updated');
    };

    const removeItem = (productId) => {
        const updated = cartItems.filter(item => item.id !== productId);
        localStorage.setItem('cart', JSON.stringify(updated));
        setCartItems(updated);
        toast.success('Item removed from cart');
    };

    const subtotal = cartItems.reduce((sum, item) => {
        const price = item.discounted_price || item.price;
        return sum + (price * item.quantity);
    }, 0);
    
    const shipping = subtotal > 999 ? 0 : 99;
    const total = subtotal + shipping;

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '100px 20px 40px' }}>
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: '30px' }}
            >
                <h1 style={{ fontSize: '2rem' }}>Shopping Cart</h1>
            </motion.div>

            {cartItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px' }}>
                    <FaShoppingBag size={80} color="#ccc" />
                    <h2>Your cart is empty</h2>
                    <p>Add some products to your cart</p>
                    <button
                        onClick={() => navigate('/shop')}
                        style={{
                            padding: '12px 30px',
                            background: '#6C63FF',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            marginTop: '20px'
                        }}
                    >
                        Continue Shopping
                    </button>
                </div>
            ) : (
                <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
                    <div style={{ flex: 2 }}>
                        {cartItems.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                style={{
                                    display: 'flex',
                                    gap: '20px',
                                    padding: '20px',
                                    background: 'white',
                                    borderRadius: '12px',
                                    marginBottom: '15px',
                                    boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
                                }}
                            >
                                <img
                                    src={item.images?.[0] || 'https://via.placeholder.com/100'}
                                    alt={item.name}
                                    style={{ width: '100px', height: '120px', objectFit: 'cover', borderRadius: '8px' }}
                                />
                                
                                <div style={{ flex: 1 }}>
                                    <h3>{item.name}</h3>
                                    <p style={{ color: '#666', fontSize: '14px' }}>{item.brand}</p>
                                    <div style={{ marginTop: '10px' }}>
                                        <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#333' }}>
                                            ₹{item.discounted_price || item.price}
                                        </span>
                                    </div>
                                </div>
                                
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <button
                                            onClick={() => updateQuantity(item.id, -1)}
                                            style={{
                                                width: '30px',
                                                height: '30px',
                                                borderRadius: '50%',
                                                border: '1px solid #ddd',
                                                background: 'white',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <FaMinus size={12} />
                                        </button>
                                        <span style={{ width: '30px', textAlign: 'center' }}>{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.id, 1)}
                                            style={{
                                                width: '30px',
                                                height: '30px',
                                                borderRadius: '50%',
                                                border: '1px solid #ddd',
                                                background: 'white',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <FaPlus size={12} />
                                        </button>
                                    </div>
                                    
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            color: '#FF476C'
                                        }}
                                    >
                                        <FaTrash size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    <div style={{ flex: 1 }}>
                        <div style={{
                            background: 'white',
                            padding: '25px',
                            borderRadius: '12px',
                            position: 'sticky',
                            top: '100px'
                        }}>
                            <h3 style={{ marginBottom: '20px' }}>Order Summary</h3>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                <span>Subtotal</span>
                                <span>₹{subtotal}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                <span>Shipping</span>
                                <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
                            </div>
                            <div style={{ borderTop: '1px solid #eee', margin: '15px 0', paddingTop: '15px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px' }}>
                                    <span>Total</span>
                                    <span>₹{total}</span>
                                </div>
                            </div>
                            
                            <button
                                onClick={() => navigate('/checkout')}
                                style={{
                                    width: '100%',
                                    padding: '14px',
                                    background: '#6C63FF',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    marginTop: '10px'
                                }}
                            >
                                Proceed to Checkout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Cart;

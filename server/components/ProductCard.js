import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaHeart, FaShoppingCart, FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const ProductCard = ({ product, onAddToCart, onAddToWishlist }) => {
    const [isHovered, setIsHovered] = useState(false);
    const navigate = useNavigate();

    const renderRating = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        
        for (let i = 0; i < fullStars; i++) {
            stars.push(<FaStar key={i} color="#FFB700" size={14} />);
        }
        if (hasHalfStar) {
            stars.push(<FaStarHalfAlt key="half" color="#FFB700" size={14} />);
        }
        const emptyStars = 5 - stars.length;
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<FaRegStar key={`empty-${i}`} color="#FFB700" size={14} />);
        }
        return stars;
    };

    const discount = product.discounted_price 
        ? Math.round(((product.price - product.discounted_price) / product.price) * 100)
        : 0;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            style={{
                background: 'white',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                cursor: 'pointer',
                position: 'relative'
            }}
            onClick={() => navigate(`/product/${product.id}`)}
        >
            {/* Discount Badge */}
            {discount > 0 && (
                <div style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    background: '#FF476C',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    zIndex: 1
                }}>
                    {discount}% OFF
                </div>
            )}

            {/* Wishlist Button */}
            <button
                onClick={(e) => { e.stopPropagation(); onAddToWishlist(product.id); }}
                style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '35px',
                    height: '35px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1,
                    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                }}
            >
                <FaHeart color="#FF476C" />
            </button>

            {/* Product Image */}
            <div style={{ position: 'relative', overflow: 'hidden', height: '300px' }}>
                <img
                    src={product.images?.[0] || 'https://via.placeholder.com/300x400?text=No+Image'}
                    alt={product.name}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.3s',
                        transform: isHovered ? 'scale(1.05)' : 'scale(1)'
                    }}
                />
            </div>

            {/* Product Info */}
            <div style={{ padding: '15px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '5px', color: '#333' }}>{product.name}</h3>
                <p style={{ color: '#666', fontSize: '12px', marginBottom: '8px' }}>{product.brand}</p>
                
                {/* Rating */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', gap: '2px' }}>
                        {renderRating(product.rating || 0)}
                    </div>
                    <span style={{ fontSize: '12px', color: '#666' }}>({product.rating_count || 0})</span>
                </div>

                {/* Price */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    {product.discounted_price ? (
                        <>
                            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#333' }}>
                                ₹{product.discounted_price}
                            </span>
                            <span style={{ fontSize: '14px', color: '#999', textDecoration: 'line-through' }}>
                                ₹{product.price}
                            </span>
                        </>
                    ) : (
                        <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#333' }}>
                            ₹{product.price}
                        </span>
                    )}
                </div>

                {/* Add to Cart Button */}
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
                    style={{
                        width: '100%',
                        padding: '10px',
                        background: isHovered ? '#6C63FF' : '#333',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        fontWeight: 'bold',
                        transition: 'all 0.3s'
                    }}
                >
                    <FaShoppingCart /> Add to Cart
                </motion.button>
            </div>
        </motion.div>
    );
};

export default ProductCard;
import React from 'react';
import { motion } from 'framer-motion';

const CreativeButton = ({ children, onClick, type = 'button', variant = 'primary', isLoading = false }) => {
  const variants = {
    primary: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
    },
    secondary: {
      background: 'rgba(255, 255, 255, 0.1)',
      color: '#fff',
      border: '1px solid rgba(255, 255, 255, 0.2)',
    },
  };

  const currentVariant = variants[variant] || variants.primary;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      disabled={isLoading}
      style={{
        width: '100%',
        padding: '12px 24px',
        border: 'none',
        borderRadius: '12px',
        fontWeight: 'bold',
        cursor: isLoading ? 'not-allowed' : 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        fontSize: '16px',
        transition: 'all 0.3s',
        opacity: isLoading ? 0.7 : 1,
        ...currentVariant,
      }}
    >
      {isLoading ? 'Loading...' : children}
    </motion.button>
  );
};

export default CreativeButton;

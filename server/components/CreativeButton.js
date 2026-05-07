import React from 'react';
import { motion } from 'framer-motion';

const CreativeButton = ({ children, onClick, type = 'button', variant = 'primary', icon: Icon = null }) => {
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
    danger: {
      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      color: 'white',
    },
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      style={{
        padding: '12px 24px',
        border: 'none',
        borderRadius: '12px',
        fontWeight: 'bold',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '16px',
        transition: 'all 0.3s',
        ...variants[variant],
      }}
    >
      {Icon && <Icon size={18} />}
      {children}
    </motion.button>
  );
};

export default CreativeButton;

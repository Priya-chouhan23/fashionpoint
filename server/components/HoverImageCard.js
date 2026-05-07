import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaHeart, FaComment } from 'react-icons/fa';

const HoverImageCard = ({ image, onLike, onComment }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -10 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      style={{
        background: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '15px',
        overflow: 'hidden',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        cursor: 'pointer',
      }}
    >
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <motion.img
          src={image.url}
          alt={image.title}
          animate={{ scale: isHovered ? 1.05 : 1 }}
          transition={{ duration: 0.3 }}
          style={{
            width: '100%',
            height: '300px',
            objectFit: 'cover',
          }}
        />
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '20px',
            background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
          }}
        >
          <h3 style={{ color: 'white', marginBottom: '5px' }}>{image.title}</h3>
          <p style={{ color: '#B8B8D4', fontSize: '14px' }}>{image.user}</p>
        </motion.div>
      </div>
      
      <div style={{ padding: '15px', display: 'flex', justifyContent: 'space-between' }}>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsLiked(!isLiked)}
          style={{
            background: 'none',
            border: 'none',
            color: isLiked ? '#FF476C' : '#B8B8D4',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <FaHeart /> {image.likes + (isLiked ? 1 : 0)}
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          style={{
            background: 'none',
            border: 'none',
            color: '#B8B8D4',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <FaComment /> {image.comments}
        </motion.button>
      </div>
    </motion.div>
  );
};

export default HoverImageCard;

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaSearch, FaFilter, FaHeart, FaComment, FaEye } from 'react-icons/fa';
import GlassCard from '../components/Common/GlassCard';
import AnimatedBackground from '../components/Common/AnimatedBackground';
import ImageUpload from '../components/Gallery/ImageUpload';
import API from '../utils/api';
import toast from 'react-hot-toast';

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('latest');
  const [showUpload, setShowUpload] = useState(false);

  // Sample images - replace with your actual API data
  const sampleImages = [
    { id: 1, url: 'https://picsum.photos/id/1015/400/300', title: 'Mountain Landscape', likes: 128, comments: 23, views: 456, user: 'John Doe' },
    { id: 2, url: 'https://picsum.photos/id/104/400/300', title: 'Beautiful Sunset', likes: 89, comments: 12, views: 234, user: 'Jane Smith' },
    { id: 3, url: 'https://picsum.photos/id/106/400/300', title: 'City Lights', likes: 56, comments: 8, views: 189, user: 'Mike Johnson' },
    { id: 4, url: 'https://picsum.photos/id/107/400/300', title: 'Flower Garden', likes: 234, comments: 45, views: 678, user: 'Sarah Williams' },
    { id: 5, url: 'https://picsum.photos/id/116/400/300', title: 'Beach Paradise', likes: 167, comments: 34, views: 445, user: 'David Brown' },
    { id: 6, url: 'https://picsum.photos/id/119/400/300', title: 'Mountain Peak', likes: 92, comments: 15, views: 267, user: 'Emily Davis' },
  ];

  useEffect(() => {
    loadImages();
  }, []);

  const loadImages = async () => {
    setLoading(true);
    try {
      // Replace with your actual API call
      // const response = await API.get('/images');
      // setImages(response.data);
      
      // Using sample data for now
      setTimeout(() => {
        setImages(sampleImages);
        setLoading(false);
      }, 1000);
    } catch (error) {
      toast.error('Failed to load images');
      setLoading(false);
    }
  };

  const filteredImages = images.filter(img =>
    img.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedImages = [...filteredImages].sort((a, b) => {
    if (filter === 'latest') return b.id - a.id;
    if (filter === 'popular') return b.likes - a.likes;
    if (filter === 'views') return b.views - a.views;
    return 0;
  });

  return (
    <>
      <AnimatedBackground />
      <div style={{ padding: '100px 20px 40px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '30px' }}
        >
          <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>
            📸 Image Gallery
          </h1>
          <p style={{ color: '#B8B8D4' }}>Explore beautiful moments from our community</p>
        </motion.div>

        {/* Search and Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            display: 'flex',
            gap: '15px',
            marginBottom: '30px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, position: 'relative', minWidth: '200px' }}>
            <FaSearch style={{
              position: 'absolute',
              left: '15px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#6C63FF',
            }} />
            <input
              type="text"
              placeholder="Search images..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 15px 12px 45px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                color: 'white',
                fontSize: '16px',
                outline: 'none',
              }}
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{
              padding: '12px 20px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              color: 'white',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="latest">Latest</option>
            <option value="popular">Most Liked</option>
            <option value="views">Most Viewed</option>
          </select>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowUpload(!showUpload)}
            style={{
              padding: '12px 25px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              borderRadius: '12px',
              color: 'white',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Upload Image
          </motion.button>
        </motion.div>

        {/* Upload Section */}
        {showUpload && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ marginBottom: '30px' }}
          >
            <ImageUpload onUploadComplete={loadImages} />
          </motion.div>
        )}

        {/* Image Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <div style={{
              width: '50px',
              height: '50px',
              border: '3px solid rgba(108,99,255,0.3)',
              borderTop: '3px solid #6C63FF',
              borderRadius: '50%',
              margin: '0 auto',
              animation: 'spin 1s linear infinite',
            }} />
            <style>{'@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }'}</style>
            <p style={{ marginTop: '20px', color: '#B8B8D4' }}>Loading gallery...</p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '25px',
          }}>
            {sortedImages.map((image, index) => (
              <motion.div
                key={image.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -5 }}
              >
                <GlassCard>
                  <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '12px' }}>
                    <img
                      src={image.url}
                      alt={image.title}
                      style={{
                        width: '100%',
                        height: '250px',
                        objectFit: 'cover',
                        transition: 'transform 0.5s',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    />
                  </div>
                  
                  <div style={{ padding: '15px' }}>
                    <h3 style={{ marginBottom: '8px' }}>{image.title}</h3>
                    <p style={{ color: '#B8B8D4', fontSize: '14px', marginBottom: '12px' }}>
                      by {image.user}
                    </p>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#FF6584' }}>
                          <FaHeart /> {image.likes}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#6C63FF' }}>
                          <FaComment /> {image.comments}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#00D26A' }}>
                          <FaEye /> {image.views}
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && sortedImages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <p style={{ color: '#B8B8D4' }}>No images found. Upload some!</p>
          </div>
        )}
      </div>
    </>
  );
};

export default Gallery;

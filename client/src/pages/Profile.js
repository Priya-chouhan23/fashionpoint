import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaCamera, FaHeart, FaEdit, FaSave, FaTimes, FaPalette } from 'react-icons/fa';
import GlassCard from '../components/Common/GlassCard';
import AnimatedBackground from '../components/Common/AnimatedBackground';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [userData, setUserData] = useState({
    name: 'John Doe',
    email: 'john@example.com',
    bio: 'Passionate photographer capturing beautiful moments',
    location: 'New York, USA',
    website: 'johndoe.com',
    avatar: 'https://randomuser.me/api/portraits/men/1.jpg'
  });
  const [formData, setFormData] = useState(userData);
  const { isDarkMode, toggleTheme } = useTheme();

  const stats = [
    { label: 'Photos', value: '128', icon: FaCamera, color: '#6C63FF' },
    { label: 'Followers', value: '1,234', icon: FaUser, color: '#FF6584' },
    { label: 'Likes', value: '8,945', icon: FaHeart, color: '#00D26A' },
  ];

  const handleSave = () => {
    setUserData(formData);
    setIsEditing(false);
    toast.success('Profile updated successfully!');
  };

  const handleCancel = () => {
    setFormData(userData);
    setIsEditing(false);
  };

  return (
    <>
      <AnimatedBackground />
      <div style={{ padding: '100px 20px 40px', maxWidth: '1200px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Profile Header */}
          <GlassCard>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}>
              <motion.img
                whileHover={{ scale: 1.05 }}
                src={userData.avatar}
                alt="Profile"
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid #6C63FF',
                  marginBottom: '20px',
                }}
              />
              
              {isEditing ? (
                <input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    fontSize: '28px',
                    fontWeight: 'bold',
                    textAlign: 'center',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    padding: '8px 15px',
                    color: 'white',
                    marginBottom: '10px',
                  }}
                />
              ) : (
                <h1 style={{ fontSize: '28px', marginBottom: '5px' }}>{userData.name}</h1>
              )}
              
              {isEditing ? (
                <input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    padding: '5px 15px',
                    color: '#B8B8D4',
                    textAlign: 'center',
                  }}
                />
              ) : (
                <p style={{ color: '#B8B8D4', marginBottom: '15px' }}>{userData.location}</p>
              )}
              
              {isEditing ? (
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows="3"
                  style={{
                    width: '100%',
                    maxWidth: '500px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    padding: '10px',
                    color: 'white',
                    marginTop: '10px',
                  }}
                />
              ) : (
                <p style={{ color: '#B8B8D4', maxWidth: '500px', marginBottom: '20px' }}>{userData.bio}</p>
              )}

              <div style={{ display: 'flex', gap: '15px' }}>
                {!isEditing ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsEditing(true)}
                    style={{
                      padding: '10px 25px',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: 'none',
                      borderRadius: '10px',
                      color: 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <FaEdit /> Edit Profile
                  </motion.button>
                ) : (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSave}
                      style={{
                        padding: '10px 25px',
                        background: '#00D26A',
                        border: 'none',
                        borderRadius: '10px',
                        color: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <FaSave /> Save
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleCancel}
                      style={{
                        padding: '10px 25px',
                        background: '#FF476C',
                        border: 'none',
                        borderRadius: '10px',
                        color: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <FaTimes /> Cancel
                    </motion.button>
                  </>
                )}
              </div>
            </div>
          </GlassCard>

          {/* Stats Section */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginTop: '30px',
            marginBottom: '30px',
          }}>
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{
                      width: '50px',
                      height: '50px',
                      background: `${stat.color}20`,
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <stat.icon size={24} color={stat.color} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '28px', fontWeight: 'bold' }}>{stat.value}</h3>
                      <p style={{ color: '#B8B8D4' }}>{stat.label}</p>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          {/* Settings Section */}
          <GlassCard>
            <h2 style={{ marginBottom: '20px' }}>Settings</h2>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                  <h3>Dark/Light Mode</h3>
                  <p style={{ color: '#B8B8D4', fontSize: '14px' }}>Toggle between dark and light theme</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleTheme}
                  style={{
                    padding: '10px 20px',
                    background: isDarkMode ? '#FFB700' : '#6C63FF',
                    border: 'none',
                    borderRadius: '10px',
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <FaPalette />
                  {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                </motion.button>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </>
  );
};

export default Profile;

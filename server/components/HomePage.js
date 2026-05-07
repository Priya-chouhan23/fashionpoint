// Add these imports to YOUR existing file
import AnimatedBackground from '../components/AnimatedBackground';
import GlassCard from '../components/GlassCard';
import { motion } from 'framer-motion';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import image1 from '../Assests/image/image1.jpg';
import image2 from '../Assests/image/image2.jpg';
import image3 from '../Assests/image/image3.jpg';
import image4 from '../Assests/image/image4.jpg';
import image5 from '../Assests/image/image5.jpg';
import image7 from '../Assests/image/image6.jpg';
import image6 from '../Assests/image/image7.jpg';
import image8 from '../Assests/image/image8.jpg';
import image9 from '../Assests/image/image9.jpg';

function HomePage() {
    const navigate = useNavigate();
    const [selectedImage, setSelectedImage] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const openModal = (image) => {
        setSelectedImage(image);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedImage(null);
    };

    const downloadImage = async (imageUrl, index) => {
        try {
            if (typeof imageUrl === 'string' && imageUrl.startsWith('/static/media/')) {
                const link = document.createElement('a');
                link.href = imageUrl;
                link.download = `gallery-image-${index + 1}.jpg`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } 
            else if (typeof imageUrl === 'string' && imageUrl.startsWith('http')) {
                const response = await fetch(imageUrl);
                const blob = await response.blob();
                const blobUrl = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = blobUrl;
                link.download = `gallery-image-${index + 1}.jpg`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(blobUrl);
            }
        } catch (error) {
            console.error('Download failed:', error);
            alert('Failed to download image. Please try again.');
        }
    };

    const images = [
        image1,
        image2,
        image3,
        image4,
        image5,
        image6,
        image7,
        image8,
        image9,
    ];

    return (
        
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>🖼️ Image Gallery</h1>
                <button onClick={handleLogout} style={styles.logoutButton}>
                    Logout
                </button>
            </div>
            <div style={styles.gallery}>
                {images.map((image, index) => (
                    <div key={index} style={styles.card}>
                        <img 
                            src={image} 
                            alt={`Gallery ${index + 1}`} 
                            style={styles.image}
                            onClick={() => openModal(image)}
                        />
                        <button 
                            style={styles.downloadButton}
                            onClick={(e) => {
                                e.stopPropagation();
                                downloadImage(image, index);
                            }}
                        >
                            📥 Download
                        </button>
                    </div>
                ))}
            </div>

            {/* Modal for full-size image */}
            {isModalOpen && (
                <div style={styles.modal} onClick={closeModal}>
                    <div style={styles.modalContent}>
                        <span style={styles.close} onClick={closeModal}>&times;</span>
                        <img 
                            src={selectedImage} 
                            alt="Full size" 
                            style={styles.modalImage} 
                            onClick={(e) => e.stopPropagation()}
                        />
                        <button 
                            style={styles.modalDownloadButton}
                            onClick={(e) => {
                                e.stopPropagation();
                                const index = images.findIndex(img => img === selectedImage);
                                downloadImage(selectedImage, index);
                            }}
                        >
                            📥 Download Image
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        backgroundColor: '#000080', // Navy Blue (matching login page)
        fontFamily: 'Arial, sans-serif'
    },
    header: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        padding: '20px 40px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        borderBottom: '3px solid #FFD700', // Gold border
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap'
    },
    title: {
        margin: 0,
        color: '#000080', // Navy blue title
        fontSize: '28px'
    },
    logoutButton: {
        padding: '10px 20px',
        fontSize: '16px',
        backgroundColor: '#dc3545',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
    },
    gallery: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '20px',
        padding: '20px',
        maxWidth: '1400px',
        margin: '0 auto'
    },
    card: {
        backgroundColor: 'white',
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        transition: 'transform 0.3s ease',
        position: 'relative',
        border: '2px solid #FFD700' // Gold border
    },
    image: {
        width: '100%',
        height: 'auto',
        display: 'block',
        cursor: 'pointer'
    },
    downloadButton: {
        width: '100%',
        padding: '10px',
        backgroundColor: '#28a745',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 'bold',
        transition: 'background-color 0.3s ease'
    },
    modal: {
        position: 'fixed',
        zIndex: 1000,
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0,0,0,0.9)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer'
    },
    modalContent: {
        position: 'relative',
        maxWidth: '90%',
        maxHeight: '90%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        border: '3px solid #FFD700', // Gold border
        borderRadius: '8px',
        padding: '10px',
        backgroundColor: 'rgba(0,0,0,0.5)'
    },
    modalImage: {
        width: '100%',
        height: 'auto',
        maxHeight: '80vh',
        objectFit: 'contain',
        borderRadius: '4px'
    },
    modalDownloadButton: {
        marginTop: '20px',
        padding: '12px 24px',
        backgroundColor: '#28a745',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: 'bold',
        transition: 'background-color 0.3s ease'
    },
    close: {
        position: 'absolute',
        top: '-40px',
        right: '0',
        color: '#fff',
        fontSize: '35px',
        fontWeight: 'bold',
        cursor: 'pointer',
        padding: '10px',
        zIndex: 1001
    }
};

export default HomePage;
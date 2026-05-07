import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCamera, FaHeart, FaUserFriends, FaImage, FaPlus, FaTrash, FaUpload, FaSignOutAlt, FaEdit, FaTimes, FaEye, FaExchangeAlt, FaComment, FaPaperPlane, FaTrashAlt, FaComments, FaCloudDownloadAlt, FaDownload } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import AnimatedBackground from '../components/AnimatedBackground';
import GlassCard from '../components/GlassCard';

const Dashboard = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: null
  });
  const [preview, setPreview] = useState(null);
  const [stats, setStats] = useState({
    totalPhotos: 0,
    totalLikes: 0,
    totalComments: 0,
    totalDownloads: 0
  });
  
  // Modal states
  const [selectedImage, setSelectedImage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isReplacing, setIsReplacing] = useState(false);
  const [editData, setEditData] = useState({ title: '', description: '' });
  const [replaceFile, setReplaceFile] = useState(null);
  const [replacePreview, setReplacePreview] = useState(null);
  const [replacing, setReplacing] = useState(false);
  
  // Comment states
  const [comments, setComments] = useState([]);
  const [totalComments, setTotalComments] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);
  
  const navigate = useNavigate();

  const getToken = () => localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
    navigate('/login');
  };

  // Fetch user images
  const fetchImages = async () => {
    const token = getToken();
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await axios.get('http://localhost:5000/api/images/user-images', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success && response.data.images) {
        setImages(response.data.images);
        const totalPhotos = response.data.images.length;
        const totalLikes = response.data.images.reduce((sum, img) => sum + (img.likes || 0), 0);
        const totalComments = response.data.images.reduce((sum, img) => sum + (img.comment_count || 0), 0);
        const totalDownloads = response.data.images.reduce((sum, img) => sum + (img.download_count || 0), 0);
        
        setStats({ totalPhotos, totalLikes, totalComments, totalDownloads });
      }
    } catch (error) {
      console.error('Error fetching images:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle file selection for replace
  const handleReplaceFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReplaceFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setReplacePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle upload new image
  const handleUpload = async () => {
    if (!formData.image) {
      toast.error('Please select an image');
      return;
    }

    const token = getToken();
    if (!token) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }

    setUploading(true);
    const data = new FormData();
    data.append('image', formData.image);
    data.append('title', formData.title || 'Untitled');
    data.append('description', formData.description || '');

    try {
      const response = await axios.post('http://localhost:5000/api/images/upload', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        toast.success('Image uploaded successfully!');
        setFormData({ title: '', description: '', image: null });
        setPreview(null);
        setShowUpload(false);
        await fetchImages();
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // Handle delete
  const handleDelete = async (imageId) => {
    if (!window.confirm('Are you sure you want to delete this image?')) return;

    const token = getToken();
    try {
      await axios.delete(`http://localhost:5000/api/images/${imageId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      toast.success('Image deleted');
      setShowModal(false);
      await fetchImages();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Delete failed');
    }
  };

  // Handle like
  const handleLike = async (imageId) => {
    const token = getToken();
    try {
      const response = await axios.post(`http://localhost:5000/api/images/like/${imageId}`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.data.success) {
        await fetchImages();
        if (selectedImage && selectedImage.id === imageId) {
          setSelectedImage({ ...selectedImage, likes: response.data.likes });
        }
      }
    } catch (error) {
      console.error('Like error:', error);
      toast.error('Failed to like');
    }
  };

  // Handle download
  const handleDownload = async (imageId, title) => {
    try {
        const token = getToken();
        if (!token) {
            toast.error('Please login first');
            return;
        }
        
        toast.loading('Downloading...', { id: 'download' });
        
        const response = await axios.get(`http://localhost:5000/api/images/download/${imageId}`, {
            headers: { 'Authorization': `Bearer ${token}` },
            responseType: 'blob'
        });
        
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${title || 'image'}.jpg`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        
        toast.success('Download started!', { id: 'download' });
        
        // Refresh images to update download count
        await fetchImages();
        
    } catch (error) {
        console.error('Download error:', error);
        toast.error('Download failed', { id: 'download' });
    }
};
  // Handle edit title/description only
  const handleUpdate = async () => {
    const token = getToken();
    try {
      const response = await axios.put(`http://localhost:5000/api/images/${selectedImage.id}`, {
        title: editData.title,
        description: editData.description
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.data.success) {
        toast.success('Image details updated!');
        setIsEditing(false);
        await fetchImages();
        setSelectedImage({ ...selectedImage, title: editData.title, description: editData.description });
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  // Handle replace image
  const handleReplaceImage = async () => {
    if (!replaceFile) {
      toast.error('Please select a new image');
      return;
    }

    const token = getToken();
    setReplacing(true);
    
    const data = new FormData();
    data.append('image', replaceFile);
    data.append('title', editData.title);
    data.append('description', editData.description);

    try {
      const response = await axios.put(`http://localhost:5000/api/images/update-image/${selectedImage.id}`, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        toast.success('Image replaced successfully!');
        setIsReplacing(false);
        setReplaceFile(null);
        setReplacePreview(null);
        await fetchImages();
        setShowModal(false);
      }
    } catch (error) {
      console.error('Replace error:', error);
      toast.error('Replace failed');
    } finally {
      setReplacing(false);
    }
  };

  // Fetch comments for selected image
  const fetchComments = async (imageId) => {
    setLoadingComments(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/images/${imageId}/comments`);
      if (response.data.success) {
        setComments(response.data.comments);
        setTotalComments(response.data.totalComments);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoadingComments(false);
    }
  };

  // Add comment
  const handleAddComment = async () => {
    if (!newComment.trim()) { toast.error('Please enter a comment'); return; }
    const token = getToken();
    setSubmittingComment(true);
    try {
        const response = await axios.post(`http://localhost:5000/api/images/${selectedImage.id}/comments`,
            { comment: newComment },
            { headers: { 'Authorization': `Bearer ${token}` } }
        );
        if (response.data.success) {
            toast.success('Comment added!');
            setNewComment('');
            await fetchComments(selectedImage.id);
            await fetchImages(); // Refresh stats
        }
    } catch (error) { toast.error('Failed to add comment'); }
    finally { setSubmittingComment(false); }
};

const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    const token = getToken();
    try {
        await axios.delete(`http://localhost:5000/api/comments/${commentId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        toast.success('Comment deleted');
        await fetchComments(selectedImage.id);
        await fetchImages(); // Refresh stats
    } catch (error) { toast.error('Delete failed'); }
};

  // Open modal
  const openModal = async (image) => {
    setSelectedImage(image);
    setEditData({ title: image.title, description: image.description || '' });
    setIsEditing(false);
    setIsReplacing(false);
    setReplaceFile(null);
    setReplacePreview(null);
    setShowModal(true);
    await fetchComments(image.id);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedImage(null);
    setIsEditing(false);
    setIsReplacing(false);
    setReplaceFile(null);
    setReplacePreview(null);
    setComments([]);
    setTotalComments(0);
    setNewComment('');
  };

  return (
    <>
      <AnimatedBackground />
      
      {/* Navbar */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        background: 'rgba(15,15,26,0.95)',
        backdropFilter: 'blur(20px)',
        padding: '15px 30px',
        zIndex: 1000,
        borderBottom: '1px solid rgba(255,255,255,0.1)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: '24px',
            cursor: 'pointer'
          }} onClick={() => navigate('/dashboard')}>
            CreativeGallery
          </h2>
          <button
            onClick={handleLogout}
            style={{
              padding: '10px 20px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              borderRadius: '10px',
              color: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              fontWeight: 'bold'
            }}
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ padding: '100px 20px 40px', maxWidth: '1200px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>
            Dashboard
          </h1>
          <p style={{ color: '#B8B8D4', marginBottom: '40px' }}>Welcome to your gallery</p>
        </motion.div>

        {/* Stats Cards - Enhanced with Comments and Downloads */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '40px',
        }}>
          {/* Total Photos Card */}
          <GlassCard>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ width: '50px', height: '50px', background: '#6C63FF20', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FaImage size={24} color="#6C63FF" />
              </div>
              <div>
                <h3 style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.totalPhotos}</h3>
                <p style={{ color: '#B8B8D4' }}>Total Photos</p>
              </div>
            </div>
          </GlassCard>

          {/* Total Likes Card */}
          <GlassCard>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ width: '50px', height: '50px', background: '#FF658420', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FaHeart size={24} color="#FF6584" />
              </div>
              <div>
                <h3 style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.totalLikes}</h3>
                <p style={{ color: '#B8B8D4' }}>Total Likes</p>
              </div>
            </div>
          </GlassCard>

          {/* Total Comments Card */}
          <GlassCard>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ width: '50px', height: '50px', background: '#00D26A20', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FaComments size={24} color="#00D26A" />
              </div>
              <div>
                <h3 style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.totalComments}</h3>
                <p style={{ color: '#B8B8D4' }}>Total Comments</p>
              </div>
            </div>
          </GlassCard>

          {/* Total Downloads Card */}
          <GlassCard>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ width: '50px', height: '50px', background: '#FFB70020', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FaCloudDownloadAlt size={24} color="#FFB700" />
              </div>
              <div>
                <h3 style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.totalDownloads}</h3>
                <p style={{ color: '#B8B8D4' }}>Total Downloads</p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Upload Button */}
        <button
          onClick={() => setShowUpload(!showUpload)}
          style={{
            width: '100%',
            padding: '15px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none',
            borderRadius: '12px',
            color: 'white',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            marginBottom: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          <FaPlus /> {showUpload ? 'Cancel Upload' : 'Upload New Image'}
        </button>

        {/* Upload Form */}
        {showUpload && (
          <div style={{ marginBottom: '30px' }}>
            <GlassCard>
              <h3 style={{ marginBottom: '20px' }}>Upload New Image</h3>
              
              {!preview ? (
                <div
                  onClick={() => document.getElementById('file-input').click()}
                  style={{
                    border: '2px dashed #6C63FF',
                    borderRadius: '15px',
                    padding: '40px',
                    textAlign: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <FaUpload size={50} color="#6C63FF" />
                  <p style={{ marginTop: '15px', color: '#B8B8D4' }}>Click to select an image</p>
                  <small style={{ color: '#6B6B8A' }}>JPG, PNG, GIF up to 5MB</small>
                  <input
                    id="file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </div>
              ) : (
                <div>
                  <img src={preview} alt="Preview" style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', borderRadius: '12px', marginBottom: '15px' }} />
                  <input
                    type="text"
                    placeholder="Image title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    style={{ width: '100%', padding: '12px', marginBottom: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: 'white' }}
                  />
                  <textarea
                    placeholder="Image description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="3"
                    style={{ width: '100%', padding: '12px', marginBottom: '15px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: 'white', resize: 'vertical' }}
                  />
                  <div style={{ display: 'flex', gap: '15px' }}>
                    <button onClick={handleUpload} disabled={uploading} style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', borderRadius: '10px', color: 'white', fontWeight: 'bold', cursor: uploading ? 'not-allowed' : 'pointer' }}>
                      {uploading ? 'Uploading...' : 'Upload Image'}
                    </button>
                    <button onClick={() => { setPreview(null); setFormData({ title: '', description: '', image: null }); }} style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '10px', color: 'white', cursor: 'pointer' }}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </GlassCard>
          </div>
        )}

        {/* Gallery Section */}
        <GlassCard>
          <h2 style={{ marginBottom: '20px' }}>Your Gallery</h2>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>
          ) : images.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <FaImage size={50} color="#6C63FF" style={{ marginBottom: '20px', opacity: 0.5 }} />
              <p>No images yet. Click "Upload New Image" to add your first photo!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {images.map((image) => (
                <div 
                  key={image.id} 
                  style={{ 
                    background: 'rgba(255,255,255,0.03)', 
                    borderRadius: '12px', 
                    overflow: 'hidden', 
                    cursor: 'pointer',
                    transition: 'transform 0.3s'
                  }} 
                  onClick={() => openModal(image)}
                >
                  <div style={{ position: 'relative' }}>
                    <img 
                      src={`http://localhost:5000${image.image_url}`} 
                      alt={image.title} 
                      style={{ width: '100%', height: '250px', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x300?text=Image+Error';
                      }}
                    />
                    <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          handleDownload(image.id, image.title); 
                        }} 
                        style={{ 
                          background: 'rgba(0,0,0,0.7)', 
                          border: 'none', 
                          borderRadius: '50%', 
                          width: '35px', 
                          height: '35px', 
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <FaDownload color="#00D26A" />
                      </button>
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          handleDelete(image.id); 
                        }} 
                        style={{ 
                          background: 'rgba(0,0,0,0.7)', 
                          border: 'none', 
                          borderRadius: '50%', 
                          width: '35px', 
                          height: '35px', 
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <FaTrash color="#FF476C" />
                      </button>
                    </div>
                    <div style={{ 
                      position: 'absolute', 
                      bottom: '10px', 
                      left: '10px', 
                      background: 'rgba(0,0,0,0.6)', 
                      padding: '5px 10px', 
                      borderRadius: '20px', 
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}>
                      <FaEye size={12} /> Click to view
                    </div>
                  </div>
                  <div style={{ padding: '15px' }}>
                    <h3>{image.title}</h3>
                    <p style={{ color: '#B8B8D4', fontSize: '14px' }}>{image.description}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                      <div style={{ display: 'flex', gap: '15px' }}>
                        <button onClick={(e) => { e.stopPropagation(); handleLike(image.id); }} style={{ background: 'none', border: 'none', color: '#FF6584', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <FaHeart /> {image.likes || 0}
                        </button>
                        <span style={{ color: '#6C63FF', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <FaComments size={14} /> {image.comment_count || 0}
                        </span>
                        <span style={{ color: '#FFB700', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <FaCloudDownloadAlt size={14} /> {image.download_count || 0}
                        </span>
                      </div>
                      <small>{new Date(image.created_at).toLocaleDateString()}</small>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Modal for Viewing/Editing/Replacing Image */}
      {showModal && selectedImage && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.95)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={closeModal}
        >
          <div
            style={{
              maxWidth: '90%',
              maxHeight: '90%',
              background: '#1A1A2E',
              borderRadius: '20px',
              overflow: 'auto',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeModal}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: 'rgba(0,0,0,0.7)',
                border: 'none',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                cursor: 'pointer',
                zIndex: 2001,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <FaTimes color="white" size={20} />
            </button>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', maxWidth: '1200px' }}>
              {/* Left side - Image */}
              <div style={{ flex: 1, minWidth: '300px' }}>
                <img 
                  src={`http://localhost:5000${selectedImage.image_url}`} 
                  alt={selectedImage.title}
                  style={{ width: '100%', maxHeight: '500px', objectFit: 'contain' }}
                />
              </div>
              
              {/* Right side - Details and Comments */}
              <div style={{ flex: 1, minWidth: '300px', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                {!isEditing && !isReplacing ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                      <h2 style={{ fontSize: '24px', margin: 0 }}>{selectedImage.title}</h2>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button 
                          onClick={() => handleDownload(selectedImage.id, selectedImage.title)} 
                          style={{
                            background: 'linear-gradient(135deg, #00D26A 0%, #00A856 100%)',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '8px 15px',
                            color: 'white',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '14px'
                          }}
                        >
                          <FaDownload /> Download
                        </button>
                        <button 
                          onClick={() => setIsEditing(true)} 
                          style={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '8px 15px',
                            color: 'white',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '14px'
                          }}
                        >
                          <FaEdit /> Edit
                        </button>
                        <button 
                          onClick={() => setIsReplacing(true)} 
                          style={{
                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '8px 15px',
                            color: 'white',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '14px'
                          }}
                        >
                          <FaExchangeAlt /> Replace
                        </button>
                      </div>
                    </div>
                    <p style={{ color: '#B8B8D4', marginBottom: '15px', fontSize: '16px' }}>
                      {selectedImage.description || 'No description provided'}
                    </p>
                    <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', alignItems: 'center' }}>
                      <button 
                        onClick={() => handleLike(selectedImage.id)} 
                        style={{ 
                          background: 'none', 
                          border: 'none', 
                          color: '#FF6584', 
                          cursor: 'pointer', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '5px',
                          fontSize: '16px'
                        }}
                      >
                        <FaHeart /> {selectedImage.likes || 0} likes
                      </button>
                      <small style={{ color: '#6B6B8A' }}>
                        📅 Uploaded: {new Date(selectedImage.created_at).toLocaleDateString()}
                      </small>
                    </div>

                    {/* Comments Section */}
                    <div style={{ marginTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
                      <h3 style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <FaComment /> Comments ({totalComments})
                      </h3>
                      
                      {/* Add Comment */}
                      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                        <input
                          type="text"
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Write a comment..."
                          style={{
                            flex: 1,
                            padding: '10px',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '8px',
                            color: 'white'
                          }}
                          onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
                        />
                        <button
                          onClick={handleAddComment}
                          disabled={submittingComment || !newComment.trim()}
                          style={{
                            padding: '10px 15px',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            border: 'none',
                            borderRadius: '8px',
                            color: 'white',
                            cursor: submittingComment || !newComment.trim() ? 'not-allowed' : 'pointer',
                            opacity: submittingComment || !newComment.trim() ? 0.6 : 1
                          }}
                        >
                          <FaPaperPlane />
                        </button>
                      </div>
                      
                      {/* Comments List */}
                      {loadingComments ? (
                        <div style={{ textAlign: 'center', padding: '20px', color: '#B8B8D4' }}>
                          Loading comments...
                        </div>
                      ) : comments.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '20px', color: '#B8B8D4' }}>
                          No comments yet. Be the first to comment!
                        </div>
                      ) : (
                        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                          {comments.map((comment) => (
                            <div key={comment.id} style={{
                              background: 'rgba(255,255,255,0.05)',
                              borderRadius: '10px',
                              padding: '10px',
                              marginBottom: '10px'
                            }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <strong style={{ color: '#6C63FF' }}>{comment.user_name}</strong>
                                <button
                                  onClick={() => handleDeleteComment(comment.id)}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#FF476C',
                                    cursor: 'pointer',
                                    fontSize: '12px'
                                  }}
                                >
                                  <FaTrashAlt size={12} />
                                </button>
                              </div>
                              <p style={{ marginTop: '5px', fontSize: '14px' }}>{comment.comment}</p>
                              <small style={{ color: '#6B6B8A', fontSize: '11px' }}>
                                {new Date(comment.created_at).toLocaleString()}
                              </small>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                ) : isEditing ? (
                  <>
                    <h3 style={{ marginBottom: '15px' }}>Edit Image Details</h3>
                    <input
                      type="text"
                      value={editData.title}
                      onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                      placeholder="Title"
                      style={{
                        width: '100%',
                        padding: '12px',
                        marginBottom: '10px',
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '8px',
                        color: 'white',
                        fontSize: '16px'
                      }}
                    />
                    <textarea
                      value={editData.description}
                      onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                      placeholder="Description"
                      rows="3"
                      style={{
                        width: '100%',
                        padding: '12px',
                        marginBottom: '15px',
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '8px',
                        color: 'white',
                        fontSize: '16px',
                        resize: 'vertical'
                      }}
                    />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button 
                        onClick={handleUpdate} 
                        style={{
                          flex: 1,
                          padding: '12px',
                          background: '#00D26A',
                          border: 'none',
                          borderRadius: '8px',
                          color: 'white',
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}
                      >
                        Save Changes
                      </button>
                      <button 
                        onClick={() => setIsEditing(false)} 
                        style={{
                          flex: 1,
                          padding: '12px',
                          background: '#FF476C',
                          border: 'none',
                          borderRadius: '8px',
                          color: 'white',
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 style={{ marginBottom: '15px' }}>Replace Current Image</h3>
                    <p style={{ color: '#B8B8D4', marginBottom: '15px' }}>
                      Current image will be deleted and replaced with the new one.
                    </p>
                    
                    {!replacePreview ? (
                      <div
                        onClick={() => document.getElementById('replace-file-input').click()}
                        style={{
                          border: '2px dashed #6C63FF',
                          borderRadius: '15px',
                          padding: '40px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          marginBottom: '15px'
                        }}
                      >
                        <FaUpload size={40} color="#6C63FF" />
                        <p style={{ marginTop: '10px', color: '#B8B8D4' }}>Click to select new image</p>
                        <small style={{ color: '#6B6B8A' }}>JPG, PNG, GIF up to 5MB</small>
                        <input
                          id="replace-file-input"
                          type="file"
                          accept="image/*"
                          onChange={handleReplaceFileChange}
                          style={{ display: 'none' }}
                        />
                      </div>
                    ) : (
                      <div style={{ marginBottom: '15px' }}>
                        <img 
                          src={replacePreview} 
                          alt="New Preview" 
                          style={{ 
                            width: '100%', 
                            maxHeight: '200px', 
                            objectFit: 'cover', 
                            borderRadius: '10px',
                            marginBottom: '10px'
                          }} 
                        />
                        <input
                          type="text"
                          value={editData.title}
                          onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                          placeholder="Title"
                          style={{
                            width: '100%',
                            padding: '12px',
                            marginBottom: '10px',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '8px',
                            color: 'white'
                          }}
                        />
                        <textarea
                          value={editData.description}
                          onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                          placeholder="Description"
                          rows="2"
                          style={{
                            width: '100%',
                            padding: '12px',
                            marginBottom: '15px',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '8px',
                            color: 'white'
                          }}
                        />
                      </div>
                    )}
                    
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button 
                        onClick={handleReplaceImage} 
                        disabled={!replaceFile || replacing}
                        style={{
                          flex: 1,
                          padding: '12px',
                          background: '#FF8C00',
                          border: 'none',
                          borderRadius: '8px',
                          color: 'white',
                          cursor: !replaceFile || replacing ? 'not-allowed' : 'pointer',
                          fontWeight: 'bold',
                          opacity: !replaceFile || replacing ? 0.6 : 1
                        }}
                      >
                        {replacing ? 'Replacing...' : 'Confirm Replace'}
                      </button>
                      <button 
                        onClick={() => {
                          setIsReplacing(false);
                          setReplaceFile(null);
                          setReplacePreview(null);
                        }} 
                        style={{
                          flex: 1,
                          padding: '12px',
                          background: '#FF476C',
                          border: 'none',
                          borderRadius: '8px',
                          color: 'white',
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboard;
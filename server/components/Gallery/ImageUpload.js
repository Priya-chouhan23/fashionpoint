import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { FaUpload, FaTimes, FaCheck } from 'react-icons/fa';
import GlassCard from '../Common/GlassCard';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const ImageUpload = ({ onUploadComplete }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    setFiles(acceptedFiles.map(file => Object.assign(file, {
      preview: URL.createObjectURL(file)
    })));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    maxSize: 5242880, // 5MB
    multiple: true
  });

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error('Please select files to upload');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });

    try {
      const response = await API.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      toast.success(`${files.length} image(s) uploaded successfully!`);
      setFiles([]);
      if (onUploadComplete) onUploadComplete();
    } catch (error) {
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  return (
    <GlassCard>
      <h3 style={{ marginBottom: '20px' }}>Upload Images</h3>
      
      <div
        {...getRootProps()}
        style={{
          border: `2px dashed ${isDragActive ? '#6C63FF' : 'rgba(255,255,255,0.2)'}`,
          borderRadius: '15px',
          padding: '40px',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.3s',
          background: isDragActive ? 'rgba(108,99,255,0.1)' : 'transparent',
        }}
      >
        <input {...getInputProps()} />
        <FaUpload size={40} color="#6C63FF" />
        <p style={{ marginTop: '15px', color: '#B8B8D4' }}>
          {isDragActive
            ? 'Drop your images here...'
            : 'Drag & drop images here, or click to select'}
        </p>
        <small style={{ color: '#6B6B8A' }}>Max 5MB per image (JPG, PNG, GIF)</small>
      </div>

      {files.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: '20px' }}
        >
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
            gap: '10px',
            marginBottom: '20px'
          }}>
            {files.map((file, index) => (
              <div key={index} style={{ position: 'relative' }}>
                <img
                  src={file.preview}
                  alt="preview"
                  style={{
                    width: '100%',
                    height: '100px',
                    objectFit: 'cover',
                    borderRadius: '8px'
                  }}
                />
                <button
                  onClick={() => removeFile(index)}
                  style={{
                    position: 'absolute',
                    top: '5px',
                    right: '5px',
                    background: 'rgba(0,0,0,0.7)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '25px',
                    height: '25px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <FaTimes size={12} color="white" />
                </button>
              </div>
            ))}
          </div>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleUpload}
            disabled={uploading}
            style={{
              width: '100%',
              padding: '12px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              borderRadius: '10px',
              color: 'white',
              fontWeight: 'bold',
              cursor: uploading ? 'not-allowed' : 'pointer',
            }}
          >
            {uploading ? 'Uploading...' : `Upload ${files.length} Image(s)`}
          </motion.button>
        </motion.div>
      )}
    </GlassCard>
  );
};

export default ImageUpload;

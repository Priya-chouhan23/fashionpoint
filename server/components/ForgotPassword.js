import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);

        try {
            const response = await axios.post('http://localhost:5000/api/forgot-password', { email });
            setMessage(response.data.message);
            setEmail('');
            
            // Redirect to login after 3 seconds
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.overlay}>
                <div style={styles.card}>
                    <h2 style={styles.title}>Forgot Password</h2>
                    <p style={styles.description}>Enter your email address and we'll send you a link to reset your password.</p>
                    <form onSubmit={handleSubmit} style={styles.form}>
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={styles.input}
                        />
                        <button type="submit" style={styles.button} disabled={loading}>
                            {loading ? 'Sending...' : 'Send Reset Link'}
                        </button>
                        {error && <p style={styles.error}>{error}</p>}
                        {message && <p style={styles.success}>{message}</p>}
                    </form>
                    <Link to="/login" style={styles.backLink}>Back to Login</Link>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        backgroundImage: 'url("https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&h=1080&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        fontFamily: 'Arial, sans-serif'
    },
    overlay: {
        minHeight: '100vh',
        backgroundColor: 'rgba(0, 0, 128, 0.7)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
        width: '100%',
        maxWidth: '400px',
        textAlign: 'center'
    },
    title: {
        marginBottom: '15px',
        color: '#000080',
        fontSize: '28px',
        fontWeight: 'bold'
    },
    description: {
        marginBottom: '25px',
        color: '#666',
        fontSize: '14px'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    input: {
        padding: '12px 15px',
        fontSize: '16px',
        border: '2px solid #e0e0e0',
        borderRadius: '8px',
        outline: 'none'
    },
    button: {
        padding: '12px',
        fontSize: '16px',
        fontWeight: 'bold',
        backgroundColor: '#000080',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer'
    },
    backLink: {
        display: 'inline-block',
        marginTop: '20px',
        color: '#000080',
        textDecoration: 'none',
        fontSize: '14px'
    },
    error: {
        color: 'red',
        textAlign: 'center',
        marginTop: '10px',
        fontSize: '14px'
    },
    success: {
        color: 'green',
        textAlign: 'center',
        marginTop: '10px',
        fontSize: '14px'
    }
};

export default ForgotPassword;
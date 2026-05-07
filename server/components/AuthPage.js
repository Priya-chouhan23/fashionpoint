import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom'; // Make sure Link is imported

function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);
        
        const endpoint = isLogin ? 'http://localhost:5000/api/login' : 'http://localhost:5000/api/register';
        
        try {
            const response = await axios.post(endpoint, { email, password });
            
            if (isLogin) {
                localStorage.setItem('token', response.data.token);
                navigate('/');
            } else {
                setMessage('Registration successful! Please login.');
                setIsLogin(true);
                setEmail('');
                setPassword('');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.overlay}>
                <div style={styles.card}>
                    <h2 style={styles.title}>{isLogin ? 'Login' : 'Register'}</h2>
                    <form onSubmit={handleSubmit} style={styles.form}>
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={styles.input}
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={styles.input}
                        />
                        <button type="submit" style={styles.button} disabled={loading}>
                            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Create Account')}
                        </button>
                        
                        {/* Forgot Password Link - Only show on Login mode */}
                        {isLogin && (
                            <Link to="/forgot-password" style={styles.forgotLink}>
                                Forgot Password?
                            </Link>
                        )}
                        
                        {error && <p style={styles.error}>{error}</p>}
                        {message && <p style={styles.success}>{message}</p>}
                    </form>
                    <button onClick={() => {
                        setIsLogin(!isLogin);
                        setError('');
                        setMessage('');
                    }} style={styles.switchButton}>
                        {isLogin ? 'Need an account? Register' : 'Already have an account? Login'}
                    </button>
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
        maxWidth: '400px'
    },
    title: {
        textAlign: 'center',
        marginBottom: '30px',
        color: '#000080',
        fontSize: '28px',
        fontWeight: 'bold'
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
        outline: 'none',
        transition: 'all 0.3s ease'
    },
    button: {
        padding: '12px',
        fontSize: '16px',
        fontWeight: 'bold',
        backgroundColor: '#000080',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        marginTop: '10px',
        transition: 'all 0.3s ease'
    },
    // This is your forgot password link style
    forgotLink: {
        display: 'block',
        textAlign: 'center',
        marginTop: '10px',
        color: '#000080',
        textDecoration: 'none',
        fontSize: '14px',
        transition: 'all 0.3s ease',
    '&:hover': {
        color: '#1A237E',
        textDecoration: 'underline'
    }
    },
    switchButton: {
        marginTop: '20px',
        padding: '10px',
        fontSize: '14px',
        backgroundColor: 'transparent',
        color: '#000080',
        border: 'none',
        cursor: 'pointer',
        width: '100%',
        transition: 'color 0.3s ease'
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

export default AuthPage;
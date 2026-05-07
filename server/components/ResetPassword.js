import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams, Link } from 'react-router-dom';

function ResetPassword() {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [validToken, setValidToken] = useState(false);
    const [verifying, setVerifying] = useState(true);
    const navigate = useNavigate();
    const { token } = useParams();

    useEffect(() => {
        const verifyToken = async () => {
            try {
                console.log('Verifying token:', token);
                const response = await axios.get(`http://localhost:5000/api/verify-reset-token/${token}`);
                console.log('Verification response:', response.data);
                
                if (response.data.valid) {
                    setValidToken(true);
                } else {
                    setError('Invalid or expired reset link. Please request a new one.');
                }
            } catch (err) {
                console.error('Verification error:', err);
                setError('Failed to verify reset link.');
            } finally {
                setVerifying(false);
            }
        };
        
        if (token) {
            verifyToken();
        } else {
            setError('No reset token provided.');
            setVerifying(false);
        }
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        
        setLoading(true);
        
        try {
            console.log('Sending reset request...');
            const response = await axios.post('http://localhost:5000/api/reset-password', {
                token,
                newPassword: password
            });
            
            console.log('Reset response:', response.data);
            setMessage(response.data.message);
            
            setTimeout(() => {
                navigate('/login');
            }, 3000);
            
        } catch (err) {
            console.error('Reset error:', err.response?.data);
            setError(err.response?.data?.error || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };
    
    if (verifying) {
        return (
            <div style={styles.container}>
                <div style={styles.overlay}>
                    <div style={styles.card}>
                        <h2>Verifying...</h2>
                        <p>Please wait while we verify your reset link.</p>
                    </div>
                </div>
            </div>
        );
    }
    
    return (
        <div style={styles.container}>
            <div style={styles.overlay}>
                <div style={styles.card}>
                    <h2 style={styles.title}>Reset Password</h2>
                    {validToken ? (
                        <form onSubmit={handleSubmit}>
                            <input
                                type="password"
                                placeholder="New Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={styles.input}
                            />
                            <input
                                type="password"
                                placeholder="Confirm New Password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                style={styles.input}
                            />
                            <button type="submit" disabled={loading} style={styles.button}>
                                {loading ? 'Resetting...' : 'Reset Password'}
                            </button>
                            {error && <p style={styles.error}>{error}</p>}
                            {message && <p style={styles.success}>{message}</p>}
                        </form>
                    ) : (
                        <>
                            <p style={styles.error}>{error}</p>
                            <Link to="/login" style={styles.backLink}>Back to Login</Link>
                        </>
                    )}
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
        width: '100%',
        maxWidth: '400px',
        textAlign: 'center'
    },
    title: {
        marginBottom: '25px',
        color: '#000080',
        fontSize: '28px'
    },
    input: {
        width: '100%',
        padding: '12px',
        margin: '10px 0',
        fontSize: '16px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        boxSizing: 'border-box'
    },
    button: {
        width: '100%',
        padding: '12px',
        backgroundColor: '#000080',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '16px'
    },
    backLink: {
        display: 'inline-block',
        marginTop: '20px',
        color: '#000080',
        textDecoration: 'none'
    },
    error: {
        color: 'red',
        marginTop: '10px'
    },
    success: {
        color: 'green',
        marginTop: '10px'
    }
};

export default ResetPassword;
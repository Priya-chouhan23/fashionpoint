import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';

const OrderSuccess = () => {
    const location = useLocation();
    const { paymentId } = location.state || {};

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '100px 20px', textAlign: 'center' }}>
            <FaCheckCircle size={80} color="#00D26A" />
            <h1 style={{ marginTop: '20px' }}>Payment Successful!</h1>
            <p style={{ color: '#666', marginTop: '10px' }}>
                Your order has been placed successfully.
            </p>
            {paymentId && (
                <p style={{ color: '#999', fontSize: '14px', marginTop: '10px' }}>
                    Payment ID: {paymentId}
                </p>
            )}
            <Link to="/shop">
                <button style={{
                    marginTop: '30px',
                    padding: '12px 30px',
                    background: '#6C63FF',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                }}>
                    Continue Shopping
                </button>
            </Link>
        </div>
    );
};

export default OrderSuccess;
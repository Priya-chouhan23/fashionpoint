import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadRazorpayScript, initiatePayment } from '../services/paymentService';
import toast from 'react-hot-toast';

const Checkout = () => {
    const [loading, setLoading] = useState(false);
    const [cartTotal, setCartTotal] = useState(0);
    const [customerDetails, setCustomerDetails] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
    });
    const navigate = useNavigate();

    useEffect(() => {
        // Load cart total from localStorage
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const total = cart.reduce((sum, item) => {
            const price = item.discounted_price || item.price;
            return sum + (price * item.quantity);
        }, 0);
        setCartTotal(total);
    }, []);

    const handleInputChange = (e) => {
        setCustomerDetails({
            ...customerDetails,
            [e.target.name]: e.target.value,
        });
    };

    const handlePayment = async () => {
        // Validate customer details
        if (!customerDetails.name || !customerDetails.email || !customerDetails.phone) {
            toast.error('Please fill all required fields');
            return;
        }

        setLoading(true);

        try {
            // Load Razorpay script
            const scriptLoaded = await loadRazorpayScript();
            if (!scriptLoaded) {
                toast.error('Failed to load payment gateway. Please refresh and try again.');
                setLoading(false);
                return;
            }

            // Initiate payment
            const result = await initiatePayment(
                cartTotal,
                `order_${Date.now()}`,
                customerDetails
            );

            if (result.success) {
                toast.success('Payment successful!');
                // Clear cart after successful payment
                localStorage.removeItem('cart');
                navigate('/order-success', { state: { paymentId: result.response.razorpay_payment_id } });
            }
        } catch (error) {
            console.error('Payment error:', error);
            toast.error(error.message || 'Payment failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '100px 20px 40px', display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
            {/* Customer Information Form */}
            <div style={{ flex: 1, background: 'white', padding: '30px', borderRadius: '12px' }}>
                <h2>Shipping Information</h2>
                
                <div style={{ marginBottom: '20px' }}>
                    <label>Full Name *</label>
                    <input
                        type="text"
                        name="name"
                        value={customerDetails.name}
                        onChange={handleInputChange}
                        style={{ width: '100%', padding: '10px', marginTop: '5px', border: '1px solid #ddd', borderRadius: '8px' }}
                        required
                    />
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label>Email *</label>
                    <input
                        type="email"
                        name="email"
                        value={customerDetails.email}
                        onChange={handleInputChange}
                        style={{ width: '100%', padding: '10px', marginTop: '5px', border: '1px solid #ddd', borderRadius: '8px' }}
                        required
                    />
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label>Phone Number *</label>
                    <input
                        type="tel"
                        name="phone"
                        value={customerDetails.phone}
                        onChange={handleInputChange}
                        style={{ width: '100%', padding: '10px', marginTop: '5px', border: '1px solid #ddd', borderRadius: '8px' }}
                        required
                    />
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label>Delivery Address</label>
                    <textarea
                        name="address"
                        value={customerDetails.address}
                        onChange={handleInputChange}
                        rows="3"
                        style={{ width: '100%', padding: '10px', marginTop: '5px', border: '1px solid #ddd', borderRadius: '8px' }}
                    />
                </div>
            </div>

            {/* Order Summary */}
            <div style={{ width: '350px', background: 'white', padding: '30px', borderRadius: '12px', height: 'fit-content' }}>
                <h2>Order Summary</h2>
                
                <div style={{ margin: '20px 0', padding: '15px 0', borderTop: '1px solid #eee', borderBottom: '1px solid #eee' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span>Subtotal</span>
                        <span>₹{cartTotal}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span>Shipping</span>
                        <span>{cartTotal > 999 ? 'Free' : '₹99'}</span>
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
                    <span>Total</span>
                    <span>₹{cartTotal + (cartTotal > 999 ? 0 : 99)}</span>
                </div>

                <button
                    onClick={handlePayment}
                    disabled={loading}
                    style={{
                        width: '100%',
                        padding: '15px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '18px',
                        fontWeight: 'bold',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.7 : 1,
                    }}
                >
                    {loading ? 'Processing...' : `Pay ₹${cartTotal + (cartTotal > 999 ? 0 : 99)}`}
                </button>

                <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '12px', color: '#666' }}>
                    Secure payment powered by Razorpay
                </p>
            </div>
        </div>
    );
};

export default Checkout;
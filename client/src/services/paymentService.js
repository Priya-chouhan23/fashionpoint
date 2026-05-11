import axios from 'axios';

const API_URL = 'http://localhost:5002/api/payment';

/**
 * Load Razorpay script dynamically
 */
export const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
script.src = 'https://checkout.razorpay.com/v1/checkout.js';
script.async = true;  // Add this instead of preload
document.body.appendChild(script);
    });
};

/**
 * Create order on backend
 */
export const createOrder = async (amount, receipt) => {
    try {
        const response = await axios.post(`${API_URL}/create-order`, {
            amount: amount,
            receipt: receipt,
        });
        return response.data;
    } catch (error) {
        console.error('Order creation failed:', error);
        throw error;
    }
};

/**
 * Verify payment on backend
 */
export const verifyPayment = async (order_id, payment_id, signature) => {
    try {
        const response = await axios.post(`${API_URL}/verify`, {
            order_id,
            payment_id,
            signature,
        });
        return response.data;
    } catch (error) {
        console.error('Payment verification failed:', error);
        throw error;
    }
};

/**
 * Initialize Razorpay checkout
 */
export const initiatePayment = async (amount, orderId, customerDetails) => {
    const order = await createOrder(amount, `order_${Date.now()}`);
    
    const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        name: 'FashionPoint',
        description: 'Payment for Order',
        image: 'https://your-logo-url.com/logo.png',
        order_id: order.order_id,
        handler: async (response) => {
            // Verify payment on backend
            const verification = await verifyPayment(
                response.razorpay_order_id,
                response.razorpay_payment_id,
                response.razorpay_signature
            );
            
            if (verification.success) {
                return { success: true, paymentId: response.razorpay_payment_id };
            } else {
                throw new Error('Payment verification failed');
            }
        },
        prefill: {
            name: customerDetails.name,
            email: customerDetails.email,
            contact: customerDetails.phone,
        },
        notes: {
            address: customerDetails.address || 'Not provided',
        },
        theme: {
            color: '#6C63FF',
        },
        modal: {
            ondismiss: () => {
                console.log('Checkout closed');
            },
        },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
    
    return new Promise((resolve, reject) => {
        razorpay.on('payment.success', (response) => {
            resolve({ success: true, response });
        });
        razorpay.on('payment.error', (error) => {
            reject(error);
        });
    });
};
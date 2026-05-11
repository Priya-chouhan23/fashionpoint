const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
require('dotenv').config();

// Initialize Razorpay instance
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/**
 * Create an order - called before payment
 * POST /api/payment/create-order
 */
router.post('/create-order', async (req, res) => {
    try {
        const { amount, currency = 'INR', receipt } = req.body;

        const options = {
            amount: amount * 100, // Amount in paise (₹500 = 50000 paise)
            currency: currency,
            receipt: receipt || `receipt_${Date.now()}`,
            payment_capture: 1, // Auto-capture payment
        };

        const order = await razorpay.orders.create(options);
        
        res.json({
            success: true,
            order_id: order.id,
            amount: order.amount,
            currency: order.currency,
            key: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ success: false, message: 'Failed to create order' });
    }
});

/**
 * Verify payment - called after payment completion
 * POST /api/payment/verify
 */
router.post('/verify', async (req, res) => {
    try {
        const { order_id, payment_id, signature } = req.body;

        // Generate expected signature
        const body = order_id + '|' + payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        // Compare signatures
        if (expectedSignature === signature) {
            // Payment is verified - save to database
            res.json({
                success: true,
                message: 'Payment verified successfully',
                payment_id: payment_id,
                order_id: order_id,
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Invalid signature - payment verification failed',
            });
        }
    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({ success: false, message: 'Verification failed' });
    }
});

/**
 * Get payment status
 * GET /api/payment/status/:paymentId
 */
router.get('/status/:paymentId', async (req, res) => {
    try {
        const { paymentId } = req.params;
        const payment = await razorpay.payments.fetch(paymentId);
        
        res.json({
            success: true,
            status: payment.status,
            amount: payment.amount / 100,
            method: payment.method,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch payment status' });
    }
});

/**
 * Webhook endpoint - Receives automatic payment updates from Razorpay
 * POST /api/payment/webhook
 */
router.post('/webhook', async (req, res) => {
    try {
        // Get the webhook signature from headers
        const webhookSignature = req.headers['x-razorpay-signature'];
        
        // You'll get this secret from Razorpay Dashboard when creating webhook
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
        
        // Verify that the webhook came from Razorpay (not a fake request)
        const body = JSON.stringify(req.body);
        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(body)
            .digest('hex');
        
        if (expectedSignature !== webhookSignature) {
            console.log('❌ Invalid webhook signature');
            return res.status(400).json({ message: 'Invalid signature' });
        }
        
        console.log('✅ Webhook verified successfully');
        
        // Get the event type and payment details
        const { event, payload } = req.body;
        const payment = payload?.payment?.entity;
        
        console.log(`📢 Webhook event: ${event}`);
        console.log(`💰 Payment ID: ${payment?.id}`);
        console.log(`💵 Amount: ₹${payment?.amount / 100}`);
        console.log(`📊 Status: ${payment?.status}`);
        
        // Handle different payment events
        switch (event) {
            case 'payment.captured':
                // Payment successful - update order status
                await handleSuccessfulPayment(payment);
                break;
                
            case 'payment.failed':
                // Payment failed - update order status
                await handleFailedPayment(payment);
                break;
                
            case 'payment.authorized':
                // Payment authorized but not captured
                console.log('Payment authorized, waiting for capture');
                break;
                
            case 'refund.created':
                // Refund initiated
                await handleRefund(payment);
                break;
                
            default:
                console.log(`Unhandled event type: ${event}`);
        }
        
        // Always return 200 to acknowledge receipt
        res.json({ received: true });
        
    } catch (error) {
        console.error('❌ Webhook error:', error.message);
        // Still return 200 to avoid Razorpay retrying
        res.json({ received: true, error: error.message });
    }
});

// Helper function to handle successful payment
async function handleSuccessfulPayment(payment) {
    try {
        const { pool } = require('../db');
        
        // Extract payment details
        const paymentId = payment.id;
        const orderId = payment.order_id;
        const amount = payment.amount / 100;
        const method = payment.method;
        const email = payment.email;
        const contact = payment.contact;
        
        console.log(`✅ Payment successful!`);
        console.log(`   Payment ID: ${paymentId}`);
        console.log(`   Order ID: ${orderId}`);
        console.log(`   Amount: ₹${amount}`);
        console.log(`   Method: ${method}`);
        
        // Save payment record to database
        await pool.query(
            `INSERT INTO payments (payment_id, order_id, amount, status, method, email, phone, created_at) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
             ON CONFLICT (payment_id) DO UPDATE SET status = $4`,
            [paymentId, orderId, amount, 'captured', method, email, contact]
        );
        
        // Update order status
        await pool.query(
            `UPDATE orders SET payment_status = 'paid', order_status = 'confirmed', updated_at = CURRENT_TIMESTAMP 
             WHERE order_id = $1`,
            [orderId]
        );
        
        // Clear user's cart after successful payment (optional)
        // await pool.query(`DELETE FROM cart WHERE user_id = $1`, [userId]);
        
        console.log('📝 Database updated successfully');
        
    } catch (error) {
        console.error('Error updating database:', error.message);
    }
}

// Helper function to handle failed payment
async function handleFailedPayment(payment) {
    try {
        const { pool } = require('../db');
        
        const paymentId = payment.id;
        const orderId = payment.order_id;
        const amount = payment.amount / 100;
        const errorReason = payment.error_reason || 'Unknown error';
        
        console.log(`❌ Payment failed!`);
        console.log(`   Payment ID: ${paymentId}`);
        console.log(`   Reason: ${errorReason}`);
        
        // Save failed payment record
        await pool.query(
            `INSERT INTO payments (payment_id, order_id, amount, status, error_reason, created_at) 
             VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)`,
            [paymentId, orderId, amount, 'failed', errorReason]
        );
        
        // Update order status
        await pool.query(
            `UPDATE orders SET payment_status = 'failed', order_status = 'pending', updated_at = CURRENT_TIMESTAMP 
             WHERE order_id = $1`,
            [orderId]
        );
        
    } catch (error) {
        console.error('Error updating failed payment:', error.message);
    }
}

// Helper function to handle refunds
async function handleRefund(payment) {
    try {
        const { pool } = require('../db');
        
        const paymentId = payment.id;
        const refundAmount = payment.amount / 100;
        
        console.log(`🔄 Refund processed for payment: ${paymentId}`);
        console.log(`   Refund Amount: ₹${refundAmount}`);
        
        await pool.query(
            `UPDATE payments SET status = 'refunded', refund_amount = $1, updated_at = CURRENT_TIMESTAMP 
             WHERE payment_id = $2`,
            [refundAmount, paymentId]
        );
        
    } catch (error) {
        console.error('Error processing refund:', error.message);
    }
}

module.exports = router;


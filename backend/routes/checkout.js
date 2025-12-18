const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');

// Process checkout
router.post('/', async (req, res) => {
    try {
        console.log('💳 Processing checkout...');
        const { userId, items, total, paymentInfo, billingAddress, shippingAddress } = req.body;
        
        if (!items || items.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Cart is empty' 
            });
        }

        // Validate required payment information
        if (!paymentInfo || !paymentInfo.cardholderName) {
            return res.status(400).json({ 
                success: false, 
                message: 'Payment information is required' 
            });
        }

        // Validate billing address
        if (!billingAddress || !billingAddress.address || !billingAddress.city || 
            !billingAddress.state || !billingAddress.zip) {
            return res.status(400).json({ 
                success: false, 
                message: 'Complete billing address is required' 
            });
        }

        // Validate shipping address
        if (!shippingAddress || !shippingAddress.address || !shippingAddress.city || 
            !shippingAddress.state || !shippingAddress.zip) {
            return res.status(400).json({ 
                success: false, 
                message: 'Complete shipping address is required' 
            });
        }

        // Here you would typically:
        // 1. Validate inventory
        // 2. Process payment with payment processor (Stripe, PayPal, etc.)
        // 3. Create order record in database
        // 4. Send confirmation email
        // 5. Update inventory
        // For now, we'll simulate a successful checkout

        console.log('📦 Order details:');
        console.log(`   - Items: ${items.length}`);
        console.log(`   - Total: $${total.toFixed(2)}`);
        console.log(`   - Cardholder: ${paymentInfo.cardholderName}`);
        console.log(`   - Card ending in: ${paymentInfo.cardNumber}`);
        console.log(`   - Billing: ${billingAddress.address}, ${billingAddress.city}, ${billingAddress.state} ${billingAddress.zip}`);
        console.log(`   - Shipping: ${shippingAddress.address}, ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zip}`);

        // Generate order ID
        const orderId = 'ORD-' + Date.now();

        // Clear the user's cart after successful checkout
        if (userId) {
            const cart = await Cart.findOne({ userId });
            if (cart) {
                cart.items = [];
                await cart.save();
                console.log('🧹 Cart cleared for user:', userId);
            }
        }

        // In a real application, you would save this order to an Orders collection
        // const order = new Order({
        //     orderId: orderId,
        //     userId: userId,
        //     items: items,
        //     total: total,
        //     paymentInfo: {
        //         cardholderName: paymentInfo.cardholderName,
        //         lastFourDigits: paymentInfo.cardNumber
        //     },
        //     billingAddress: billingAddress,
        //     shippingAddress: shippingAddress,
        //     status: 'processing',
        //     createdAt: new Date()
        // });
        // await order.save();

        // Return success response
        res.json({
            success: true,
            message: 'Order placed successfully! Thank you for your purchase.',
            orderId: orderId,
            total: total,
            items: items.length,
            shippingAddress: shippingAddress
        });

        console.log('✅ Checkout completed successfully');
        console.log(`📧 Order confirmation sent for order ${orderId}`);

    } catch (err) {
        console.error('❌ Checkout error:', err);
        res.status(500).json({ 
            success: false,
            error: err.message,
            message: 'Failed to process checkout. Please try again.' 
        });
    }
});

module.exports = router;
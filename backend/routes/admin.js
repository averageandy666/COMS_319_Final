const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Simple auth middleware (for testing - use proper auth in production)
const adminAuth = (req, res, next) => {
    const { username, password } = req.body;
    
    // Simple hardcoded admin check (for testing only!)
    if (username === 'admin' && password === 'admin123') {
        next();
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
};

// Admin login
router.post('/login', adminAuth, (req, res) => {
    res.json({
        success: true,
        message: 'Login successful',
        role: 'admin',
        username: 'admin'
    });
});

// Get all users (carts represent users)
router.get('/users', async (req, res) => {
    try {
        const carts = await Cart.find({});
        const users = carts.map(cart => ({
            id: cart.userId,
            email: `${cart.userId}@example.com`, // Simulated email
            itemCount: cart.items.length,
            lastUpdated: cart.updatedAt
        }));
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all products
router.get('/products', async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get stats
router.get('/stats', async (req, res) => {
    try {
        const productCount = await Product.countDocuments();
        const cartCount = await Cart.countDocuments();
        const allCarts = await Cart.find({});
        const totalItems = allCarts.reduce((sum, cart) => sum + cart.items.length, 0);
        
        res.json({
            totalProducts: productCount,
            totalUsers: cartCount,
            totalCartItems: totalItems
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
// routes/wishlist.js
const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');

// Get or create wishlist for user
router.get('/:userId', async (req, res) => {
  try {
    console.log('Getting wishlist for user:', req.params.userId);
    let wishlist = await Wishlist.findOne({ userId: req.params.userId });
    
    if (!wishlist) {
      wishlist = new Wishlist({
        userId: req.params.userId,
        items: []
      });
      await wishlist.save();
    }
    
    res.json(wishlist);
  } catch (error) {
    console.error('Error getting wishlist:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add item to wishlist
router.post('/:userId/items', async (req, res) => {
  try {
    console.log('Adding to wishlist for user:', req.params.userId, req.body);
    const { productId, product_name, price, image, size, category } = req.body;
    
    let wishlist = await Wishlist.findOne({ userId: req.params.userId });
    
    if (!wishlist) {
      wishlist = new Wishlist({
        userId: req.params.userId,
        items: []
      });
    }
    
    // Check if item already exists
    const existingItemIndex = wishlist.items.findIndex(
      item => item.productId.toString() === productId
    );
    
    if (existingItemIndex > -1) {
      return res.status(409).json({ 
        success: false,
        error: 'Item already in wishlist',
        wishlist 
      });
    }
    
    // Add new item
    wishlist.items.push({
      productId,
      product_name,
      price,
      image,
      size: size || 'One Size',
      category: category || 'gear'
    });
    
    await wishlist.save();
    res.status(201).json({ 
      success: true, 
      message: 'Item added to wishlist',
      wishlist 
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Remove item from wishlist
router.delete('/:userId/items/:productId', async (req, res) => {
  try {
    console.log('Removing from wishlist:', req.params.userId, req.params.productId);
    const wishlist = await Wishlist.findOne({ userId: req.params.userId });
    
    if (!wishlist) {
      return res.status(404).json({ 
        success: false,
        error: 'Wishlist not found' 
      });
    }
    
    const initialLength = wishlist.items.length;
    wishlist.items = wishlist.items.filter(
      item => item.productId.toString() !== req.params.productId
    );
    
    if (wishlist.items.length === initialLength) {
      return res.status(404).json({ 
        success: false,
        error: 'Item not found in wishlist' 
      });
    }
    
    await wishlist.save();
    res.json({ 
      success: true, 
      message: 'Item removed from wishlist',
      wishlist 
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Check if item is in wishlist
router.get('/:userId/items/:productId/check', async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.params.userId });
    
    if (!wishlist) {
      return res.json({ inWishlist: false });
    }
    
    const isInWishlist = wishlist.items.some(
      item => item.productId.toString() === req.params.productId
    );
    
    res.json({ inWishlist });
  } catch (error) {
    console.error('Error checking wishlist:', error);
    res.status(500).json({ error: error.message });
  }
});

// Clear wishlist
router.delete('/:userId', async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.params.userId });
    
    if (!wishlist) {
      return res.status(404).json({ error: 'Wishlist not found' });
    }
    
    wishlist.items = [];
    await wishlist.save();
    
    res.json({ success: true, message: 'Wishlist cleared' });
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
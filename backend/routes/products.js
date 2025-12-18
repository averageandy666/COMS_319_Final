const express = require('express');
const router = express.Router();

const Product = require('../models/Product');

router.get('/', async (req, res) => {
  try {
    console.log('🔍 Fetching products from MongoDB...');
    
    const products = await Product.find({});
    
    console.log(`✅ Found ${products.length} products`);
    
    if (products.length === 0) {
      console.log('⚠️ No products found in collection');
      const collectionName = Product.collection.name;
      console.log(`📁 Collection name: ${collectionName}`);
    }
    
    res.json(products);
  } catch (err) {
    console.error('❌ Error fetching products:', err);
    res.status(500).json({ 
      error: err.message,
      details: 'Check server console for more information'
    });
  }
});

router.get('/category/:category', async (req, res) => {
  try {
    const products = await Product.find({ category: req.params.category });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
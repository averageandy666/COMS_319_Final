const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

app.get('/api/debug/users', async (req, res) => {
  try {
    const User = require('./models/User');
    const users = await User.find({});
    
    const usersWithPasswordInfo = users.map(user => ({
      _id: user._id,
      email: user.email,
      passwordLength: user.password?.length,
      passwordStartsWith: user.password?.substring(0, 10) + '...',
      dateOfBirth: user.dateOfBirth,
      createdAt: user.createdAt
    }));
    
    res.json({
      count: users.length,
      users: usersWithPasswordInfo
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/debug/products', async (req, res) => {
  try {
    const Product = require('./models/Product');
    
    const count = await Product.countDocuments();
    const sampleProducts = await Product.find().limit(3);
    
    res.json({
      database: 'swimshop',
      collection: 'products',
      totalProducts: count,
      sampleProducts: sampleProducts,
      message: count > 0 ? 'Products found!' : 'Collection exists but is empty'
    });
  } catch (error) {
    res.status(500).json({ 
      error: error.message,
      stack: error.stack 
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK',
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const authRouter = require('./routes/auth');
const wishlistRoutes = require('./routes/wishlist');
app.use('/api/auth', authRouter);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/products', require('./routes/products'));
app.use('/api/authors', require('./routes/authors'));
app.use('/api/cart', require('./routes/cart'));
app.use('/checkout', require('./routes/checkout'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

console.log('✅ All routes registered');

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Test endpoints:`);
  console.log(`  GET  http://localhost:${PORT}/api/health`);
  console.log(`  POST http://localhost:${PORT}/api/auth/register`);
  console.log(`  POST http://localhost:${PORT}/api/auth/login`);
});
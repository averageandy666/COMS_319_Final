const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

router.post('/register', async (req, res) => {
  try {
    console.log('Register request received:', req.body);
    
    const { email, password, dateOfBirth } = req.body;

    if (!email || !password || !dateOfBirth) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        received: req.body
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const dob = new Date(dateOfBirth);
    const today = new Date();
    const minDate = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate());
    
    if (dob > minDate) {
      return res.status(400).json({ error: 'You must be at least 13 years old to register' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      email,
      password: hashedPassword,
      dateOfBirth: dob
    });

    await user.save();

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    const userData = {
      _id: user._id,
      email: user.email,
      dateOfBirth: user.dateOfBirth,
      createdAt: user.createdAt
    };

    console.log('User registered successfully:', email);
    console.log('Password was hashed to:', hashedPassword.substring(0, 20) + '...');
    
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: userData
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        error: 'Validation failed',
        details: errors 
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        error: 'Email already registered' 
      });
    }
    
    res.status(500).json({ 
      error: 'Server error during registration',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    console.log('Login request received:', req.body);
    
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log('No user found with email:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log('User found. Stored password (first 30 chars):', user.password.substring(0, 30) + '...');
    console.log('Password length:', user.password.length);
    
    const isBcryptHash = user.password.startsWith('$2a$') || 
                         user.password.startsWith('$2b$') || 
                         user.password.startsWith('$2y$');
    console.log('Is bcrypt hash?', isBcryptHash);

    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('Password comparison result:', isPasswordValid);
    
    if (!isPasswordValid) {
      const salt = await bcrypt.genSalt(10);
      const testHash = await bcrypt.hash(password, salt);
      console.log('Test hash of entered password:', testHash.substring(0, 30) + '...');
      
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    const userData = {
      _id: user._id,
      email: user.email,
      dateOfBirth: user.dateOfBirth,
      createdAt: user.createdAt
    };

    console.log('Login successful for:', email);
    res.json({
      message: 'Login successful',
      token,
      user: userData
    });

  } catch (error) {
    console.error('Login error:', error);
    console.error('Error details:', error.message);
    res.status(500).json({ 
      error: 'Server error during login',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
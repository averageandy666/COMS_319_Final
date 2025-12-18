const express = require('express');
const router = express.Router();

const Author = require('../models/Authors');

router.get('/', async (req, res) => {
    try {
        console.log('🔍 Fetching authors from MongoDB...');

        const authors = await Author.find({});

        console.log(`✅ Found ${authors.length} authors`);

        if (authors.length === 0) {
            console.log('⚠️ No authors found in collection');
        }

        res.json(authors);
    } catch (err) {
        console.error('❌ Error fetching authors:', err);
        res.status(500).json({
            error: err.message,
            details: 'Check server console for more information'
        });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const author = await Author.findById(req.params.id);
        if (!author) return res.status(404).json({ error: 'Author not found' });
        res.json(author);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
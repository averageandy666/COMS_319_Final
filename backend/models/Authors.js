const mongoose = require('mongoose');

const authorSchema = new mongoose.Schema({
    name: String,
    email: String,
    img: String,
    extraImg: String,
    bio: String,
    link: String
}, {
    collection: 'authors'
});

module.exports = mongoose.model('Author', authorSchema);
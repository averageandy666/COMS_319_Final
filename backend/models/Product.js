const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    product_name: String,
    main_img: String,
    main_img_alt_text: String,
    img_list: [{
        imglink: String,
        alttext: String
    }],
    description: String,
    price: Number,
    available_sizes: [Number],
    stock_status: String,
    category: String
}, {
    collection: 'products'
});

module.exports = mongoose.model('Product', productSchema);
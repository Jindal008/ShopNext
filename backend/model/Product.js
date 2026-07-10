const moongoose = require("mongoose");
const productSchema = moongoose.Schema({
    name: { 
        type: String,
        required: true
    },  
    description: {
        type: String,
        required: true  
    },
    price: {
        type: Number,
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },
    category: { 
        type: String,
        required: true
    },  
    stock: {
        type: Number,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    ratings: {  
        type: Number,
        default: 0
    },
    numOfReviews: {
        type: Number,
        default: 0
    }
});

module.exports = moongoose.model("Product", productSchema) || moongoose.model("Product", productSchema, "products");
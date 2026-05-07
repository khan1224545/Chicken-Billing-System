const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema({
    billNo:{
        type: Number,
        required: true,
        unique: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    billingDate: {
        type: Date,
        default: Date.now,
    },
    items: [
        {
            purchaseDate: {
                type: Date,
                required: false,
            },
            quantity: {
                type: Number,
                default: 0,
            },
            weight: {
                type: Number,
                default: 0,
            },
            rate: {
                type: Number,
                default: 0,
            },
            amount: {
                type: Number,
                default: 0,
            },
        },
    ],
    totalAmount: {
        type: Number,
        default: 0,
    },
    paidAmount: {
        type: Number,
        default: 0,
    },
    balanceAmount: {
        type: Number,
        default: 0,
    },
    grandTotal: {
        type: Number,
        default: 0,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Billing', billingSchema);

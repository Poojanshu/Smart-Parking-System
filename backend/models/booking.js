
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    parking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Parking",
        required: true
    },

    startTime: {
        type: Date,
        required: true
    },

    endTime: {
        type: Date,
        required: true
    },

    totalAmount: {
        type: Number,
        required: true
    },

    // BOOKING STATUS
    status: {
        type: String,
        enum: ["confirmed", "cancelled", "completed"],
        default: "confirmed"
    },

    // PAYMENT STATUS
    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending"
    },

    // PAYMENT METHOD
    paymentMethod: {
        type: String,
        enum: ["upi", "card", "cash"],
        default: null
    },

    // TRANSACTION ID
    transactionId: {
        type: String,
        default: null
    },

    // PAYMENT DATE
    paymentDate: {
        type: Date,
        default: null
    }

}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);

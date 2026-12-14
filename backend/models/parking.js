
const mongoose = require("mongoose");

const parkingSchema = new mongoose.Schema({
    slotNumber: {
        type: String,
        required: true,
        unique: true
    },
    location: {
        type: String,
        default: "Main Parking"
    },
    status: {
        type: String,
        enum: ["available", "booked", "maintenance"],
        default: "available"
    },
    hourlyRate: {
        type: Number,
        default: 30
    }
}, { timestamps: true });

module.exports = mongoose.model("Parking", parkingSchema);

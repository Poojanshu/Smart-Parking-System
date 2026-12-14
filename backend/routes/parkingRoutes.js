
const express = require("express");
const Parking = require("../models/parking");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const slots = await Parking.find().sort({ slotNumber: 1 });
        res.json(slots);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

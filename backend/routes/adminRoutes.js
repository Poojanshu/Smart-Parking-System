
const express = require("express");
const router = express.Router();

const Parking = require("../models/parking");
const Booking = require("../models/booking");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

// All routes require admin authentication
router.use(auth, admin);

// ADMIN DASHBOARD STATISTICS
router.get("/stats", async (req, res) => {
    try {
        const totalSlots = await Parking.countDocuments();
        const availableSlots = await Parking.countDocuments({
            status: "available"
        });
        const bookedSlots = await Parking.countDocuments({
            status: "booked"
        });
        const totalBookings = await Booking.countDocuments();

        res.json({
            totalSlots,
            availableSlots,
            bookedSlots,
            totalBookings
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// GET ALL PARKING SLOTS
router.get("/slots", async (req, res) => {
    try {
        const slots = await Parking.find().sort({
            slotNumber: 1
        });

        res.json(slots);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// ADD NEW PARKING SLOT
router.post("/slots", async (req, res) => {
    try {
        const {
            slotNumber,
            location,
            hourlyRate
        } = req.body;

        if (!slotNumber || !location || hourlyRate == null) {
            return res.status(400).json({
                message: "All slot details are required"
            });
        }

        if (!Number.isFinite(Number(hourlyRate)) || Number(hourlyRate) < 0) {
            return res.status(400).json({
                message: "Please enter a valid hourly rate"
            });
        }

        const existingSlot = await Parking.findOne({
            slotNumber: slotNumber.trim().toUpperCase()
        });

        if (existingSlot) {
            return res.status(409).json({
                message: "This slot number already exists"
            });
        }

        const slot = await Parking.create({
            slotNumber: slotNumber.trim().toUpperCase(),
            location: location.trim(),
            hourlyRate: Number(hourlyRate),
            status: "available"
        });

        res.status(201).json({
            message: "Parking slot added successfully",
            slot
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// UPDATE PARKING SLOT
router.put("/slots/:id", async (req, res) => {
    try {
        const {
            location,
            hourlyRate,
            status
        } = req.body;

        const updates = {};

        if (location !== undefined) {
            if (!location.trim()) {
                return res.status(400).json({
                    message: "Location cannot be empty"
                });
            }
            updates.location = location.trim();
        }

        if (hourlyRate !== undefined) {
            if (
                !Number.isFinite(Number(hourlyRate)) ||
                Number(hourlyRate) < 0
            ) {
                return res.status(400).json({
                    message: "Invalid hourly rate"
                });
            }
            updates.hourlyRate = Number(hourlyRate);
        }

        if (status !== undefined) {
            if (!["available", "booked", "maintenance"].includes(status)) {
                return res.status(400).json({
                    message: "Invalid slot status"
                });
            }

            updates.status = status;
        }

        const slot = await Parking.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!slot) {
            return res.status(404).json({
                message: "Parking slot not found"
            });
        }

        res.json({
            message: "Parking slot updated successfully",
            slot
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// DELETE PARKING SLOT
router.delete("/slots/:id", async (req, res) => {
    try {
        const slot = await Parking.findById(req.params.id);

        if (!slot) {
            return res.status(404).json({
                message: "Parking slot not found"
            });
        }

        if (slot.status === "booked") {
            return res.status(409).json({
                message: "Cannot delete a booked parking slot"
            });
        }

        const existingBooking = await Booking.findOne({
            parking: slot._id,
            status: "confirmed"
        });

        if (existingBooking) {
            return res.status(409).json({
                message: "This slot has an active booking"
            });
        }

        await Parking.findByIdAndDelete(req.params.id);

        res.json({
            message: "Parking slot deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// GET ALL BOOKINGS
router.get("/bookings", async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("user", "name email")
            .populate("parking")
            .sort({ createdAt: -1 });

        res.json(bookings);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;

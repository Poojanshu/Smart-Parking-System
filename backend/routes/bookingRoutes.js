
const express = require("express");
const Booking = require("../models/booking");
const Parking = require("../models/parking");
const auth = require("../middleware/auth");

const router = express.Router();

// BOOK A PARKING SLOT AFTER SIMULATED PAYMENT
router.post("/", auth, async (req, res) => {
    try {
        const { parkingId, startTime, endTime, paymentMethod } = req.body;

        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Please login again"
            });
        }

        if (!parkingId || !startTime || !endTime || !paymentMethod) {
            return res.status(400).json({
                message: "All booking and payment details are required"
            });
        }

        if (!["upi", "card", "cash"].includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method"
            });
        }

        const start = new Date(startTime);
        const end = new Date(endTime);

        if (
            isNaN(start.getTime()) ||
            isNaN(end.getTime()) ||
            end <= start
        ) {
            return res.status(400).json({
                message: "Invalid booking time"
            });
        }

        // Check and reserve the parking slot
        const parking = await Parking.findOneAndUpdate(
            {
                _id: parkingId,
                status: "available"
            },
            {
                $set: { status: "booked" }
            },
            { new: true }
        );

        if (!parking) {
            return res.status(409).json({
                message: "Parking slot is not available"
            });
        }

        const hours = Math.ceil(
            (end - start) / (1000 * 60 * 60)
        );

        const totalAmount = hours * parking.hourlyRate;

        try {
            // SIMULATED PAYMENT SUCCESS
            const transactionId =
                "DEMO-" + Date.now() + "-" +
                Math.random().toString(36).substring(2, 8).toUpperCase();

            const booking = await Booking.create({
                user: req.user.id,
                parking: parking._id,
                startTime: start,
                endTime: end,
                totalAmount,
                status: "confirmed",
                paymentStatus: "paid",
                paymentMethod,
                transactionId,
                paymentDate: new Date()
            });

            return res.status(201).json({
                message: "Payment successful! Parking booked successfully.",
                paymentStatus: "paid",
                transactionId,
                booking
            });

        } catch (error) {
            // Release slot if booking creation fails
            await Parking.findByIdAndUpdate(
                parking._id,
                {
                    $set: { status: "available" }
                }
            );

            throw error;
        }

    } catch (error) {
        console.log("Booking Payment Error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
});

// GET MY BOOKINGS
router.get("/my-bookings", auth, async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "User authentication failed"
            });
        }

        const bookings = await Booking.find({
            user: req.user.id
        })
            .populate("parking")
            .sort({ createdAt: -1 });

        res.status(200).json(bookings);

    } catch (error) {
        console.log("My Bookings Error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
});


// CANCEL A BOOKING
// Users can cancel their own booking.
// Admins can cancel any confirmed booking.
router.patch("/:id/cancel", auth, async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Please login again"
            });
        }

        const isAdmin = req.user.role === "admin";

        const bookingFilter = {
            _id: req.params.id,
            status: "confirmed"
        };

        // Non-admin users can only cancel their own bookings
        if (!isAdmin) {
            bookingFilter.user = req.user.id;
        }

        const booking = await Booking.findOneAndUpdate(
            bookingFilter,
            {
                $set: { status: "cancelled" }
            },
            {
                new: true
            }
        );

        if (!booking) {
            return res.status(404).json({
                message: "Confirmed booking not found. It may already be cancelled or completed."
            });
        }

        try {
            // Make the parking slot available again
            await Parking.findByIdAndUpdate(
                booking.parking,
                {
                    $set: { status: "available" }
                }
            );

        } catch (error) {
            // Restore booking status if slot update fails
            await Booking.findByIdAndUpdate(
                booking._id,
                {
                    $set: { status: "confirmed" }
                }
            );

            throw error;
        }

        res.status(200).json({
            message: "Booking cancelled successfully. Parking slot is available again.",
            booking
        });

    } catch (error) {
        console.log("Cancel Booking Error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
});

// VERIFY PARKING PASS USING QR CODE
router.post("/verify", auth, async (req, res) => {
    try {
        // Only admin can verify parking passes
        if (!req.user || req.user.role !== "admin") {
            return res.status(403).json({
                verified: false,
                message: "Only admin can verify parking passes"
            });
        }

        const { bookingId } = req.body;

        if (!bookingId) {
            return res.status(400).json({
                verified: false,
                message: "Booking ID is required"
            });
        }

        const booking = await Booking.findById(bookingId)
            .populate("parking");

        if (!booking) {
            return res.status(404).json({
                verified: false,
                message: "Invalid parking pass. Booking not found."
            });
        }

        if (booking.status !== "confirmed") {
            return res.status(409).json({
                verified: false,
                message: `Parking pass is invalid. Booking status: ${booking.status}`,
                status: booking.status
            });
        }

        return res.status(200).json({
            verified: true,
            message: "Parking pass verified successfully!",
            booking: {
                bookingId: booking._id,
                slot: booking.parking
                    ? booking.parking.slotNumber
                    : "Unknown",
                startTime: booking.startTime,
                endTime: booking.endTime,
                totalAmount: booking.totalAmount,
                status: booking.status
            }
        });

    } catch (error) {
        console.log("QR Verification Error:", error.message);

        if (error.name === "CastError") {
            return res.status(400).json({
                verified: false,
                message: "Invalid Booking ID"
            });
        }

        res.status(500).json({
            verified: false,
            message: error.message
        });
    }
});

module.exports = router;

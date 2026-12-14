
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Parking = require("./models/parking");

const authRoutes = require("./routes/authRoutes");
const parkingRoutes = require("./routes/parkingRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/parking", parkingRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/admin/test", (req, res) => {
    res.send("Admin route is connected successfully!");
});

// HOME ROUTE
app.get("/", (req, res) => {
    res.send("ParkSmart Backend is Running!");
});

// START SERVER
async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully!");

        // CREATE DEMO PARKING SLOTS
        const count = await Parking.countDocuments();

        if (count === 0) {
            const slots = [];

            for (let i = 1; i <= 6; i++) {
                slots.push({
                    slotNumber: `P${String(i).padStart(2, "0")}`,
                    location: "Main Parking",
                    status: "available",
                    hourlyRate: 30
                });
            }

            await Parking.insertMany(slots);

            console.log("Demo parking slots created!");
        }

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Server Error:", error.message);
    }
}

startServer();

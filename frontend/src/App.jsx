import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import API from "./api";
import "./App.css";

function QRScanner() {

    const [scanResult, setScanResult] = useState("");

    useEffect(() => {

        const scanner = new Html5QrcodeScanner(
            "reader",
            {
                fps: 10,
                qrbox: {
                    width: 250,
                    height: 250
                }
            },
            false
        );

        scanner.render(
            (decodedText) => {

                setScanResult(decodedText);

                scanner.clear();

            },
            (error) => {
                // Ignore scanning errors
            }
        );

        return () => {
            scanner.clear().catch(() => {});
        };

    }, []);

    return (
        <div className="qr-scanner">

            <h2>Scan Parking Pass</h2>

            <p>Ask the customer to show their booking QR code.</p>

            <div id="reader"></div>

            {scanResult && (

                <div className="scan-result">

                    <h3>QR Code Scanned Successfully!</h3>

                    <p>{scanResult}</p>

                </div>

            )}

        </div>
    );
}

function App() {

    // AUTHENTICATION
    const [isLogin, setIsLogin] = useState(true);
    // PASSWORD RECOVERY STATES
    const [authView, setAuthView] = useState(
    window.location.pathname.startsWith("/reset-password/")
        ? "reset"
        : "login"
);

    const [resetToken, setResetToken] = useState(
    window.location.pathname.split("/").pop()
);

    const [forgotEmail, setForgotEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user") || "null")
    );

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // USER DATA
    const [slots, setSlots] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [bookingError, setBookingError] = useState("");

    // PAYMENT STATES
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("upi");
    const [paymentLoading, setPaymentLoading] = useState(false);

    // ADMIN DATA
    const [adminBookings, setAdminBookings] = useState([]);
    const [adminStats, setAdminStats] = useState({
        totalSlots: 0,
        availableSlots: 0,
        bookedSlots: 0,
        totalBookings: 0
    });

    const [adminLoading, setAdminLoading] = useState(false);

    // GENERAL STATES
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [activeTab, setActiveTab] = useState("parking");
    const [showAdmin, setShowAdmin] = useState(false);

    const [newSlot, setNewSlot] = useState({
        slotNumber: "",
        location: "",
        hourlyRate: ""
    });

    const isAdmin = user?.role === "admin";

    // AUTH HEADER
    function getAuthConfig() {
        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    }

    // FETCH PARKING SLOTS
    async function fetchSlots() {
        try {
            const response = await API.get("/parking");
            setSlots(response.data);
        } catch (error) {
            console.error("PARKING ERROR:", error);
            setMessage(
                error.response?.data?.message ||
                "Unable to load parking slots."
            );
        }
    }

    // FETCH MY BOOKINGS
    async function fetchBookings() {
        if (!token) return;

        setBookingLoading(true);
        setBookingError("");

        try {
            const response = await API.get(
                "/bookings/my-bookings",
                getAuthConfig()
            );

            setBookings(response.data);
        } catch (error) {
            console.error("BOOKING ERROR:", error);

            setBookingError(
                error.response?.data?.message ||
                "Unable to load your bookings."
            );
        } finally {
            setBookingLoading(false);
        }
    }

    // ADMIN STATISTICS
    async function fetchAdminStats() {
        try {
            const response = await API.get(
                "/admin/stats",
                getAuthConfig()
            );

            setAdminStats(response.data);
        } catch (error) {
            console.error("ADMIN STATS ERROR:", error);
            alert(
                error.response?.data?.message ||
                "Unable to load admin statistics."
            );
        }
    }

    // ADMIN PARKING SLOTS
    async function fetchAdminSlots() {
        try {
            const response = await API.get(
                "/admin/slots",
                getAuthConfig()
            );

            setSlots(response.data);
        } catch (error) {
            console.error("ADMIN SLOTS ERROR:", error);
            alert(
                error.response?.data?.message ||
                "Unable to load parking slots."
            );
        }
    }

    // ADMIN ALL BOOKINGS
    async function fetchAllBookings() {
        setAdminLoading(true);

        try {
            const response = await API.get(
                "/admin/bookings",
                getAuthConfig()
            );

            setAdminBookings(response.data);
        } catch (error) {
            console.error("ALL BOOKINGS ERROR:", error);
            alert(
                error.response?.data?.message ||
                "Unable to load all bookings."
            );
        } finally {
            setAdminLoading(false);
        }
    }

    // LOAD INITIAL DATA
    useEffect(() => {
        if (token) {
            fetchSlots();
            fetchBookings();

            if (user?.role === "admin") {
                fetchAdminStats();
            }
        }
    }, [token, user?.role]);

   
    // LOGIN AND REGISTER
    async function handleSubmit(e) {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            let response;

            if (isLogin) {
                response = await API.post("/auth/login", {
                    email,
                    password
                });
            } else {
                response = await API.post("/auth/register", {
                    name,
                    email,
                    password
                });

                setMessage(
                    "Registration successful! Please login."
                );

                setIsLogin(true);
                setPassword("");
                return;
            }

            const authToken = response.data.token;
            const loggedInUser = response.data.user;

            localStorage.setItem("token", authToken);
            localStorage.setItem(
                "user",
                JSON.stringify(loggedInUser)
            );

            setToken(authToken);
            setUser(loggedInUser);
            setPassword("");
            setMessage("");

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }


    // FORGOT PASSWORD
    async function handleForgotPassword(e) {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const response = await API.post(
                "/auth/forgot-password",
                {
                    email: forgotEmail
                }
            );

            setMessage(response.data.message);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to send reset link. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }


    // RESET PASSWORD
    async function handleResetPassword(e) {
        e.preventDefault();

        setMessage("");

        if (newPassword.length < 6) {
            setMessage(
                "Password must be at least 6 characters."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await API.post(
                `/auth/reset-password/${resetToken}`,
                {
                    password: newPassword
                }
            );

            setMessage(response.data.message);

            setNewPassword("");
            setConfirmPassword("");

            setTimeout(() => {
                window.history.pushState({}, "", "/");

                setAuthView("login");
                setIsLogin(true);
                setPassword("");
                setMessage("");
            }, 2000);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to reset password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    // OPEN PAYMENT PAGE
function bookSlot(parkingId) {
    const slot = slots.find(
        (item) => item._id === parkingId
    );

    if (!slot) {
        alert("Parking slot not found.");
        return;
    }

    setSelectedSlot(slot);
    setPaymentMethod("upi");
    setActiveTab("payment");
}

// COMPLETE SIMULATED PAYMENT
async function completePayment() {
    if (!selectedSlot) {
        alert("Please select a parking slot.");
        return;
    }

    setPaymentLoading(true);

    try {
        const startTime = new Date();

        const endTime = new Date(
            startTime.getTime() + 60 * 60 * 1000
        );

        console.log("PAYMENT REQUEST DATA:", {
            parkingId: selectedSlot?._id,
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            paymentMethod
});


        const response = await API.post(
            "/bookings",
            {
                parkingId: selectedSlot._id,
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString(),
                paymentMethod
            },
            getAuthConfig()
        );

        alert(
            "Payment Successful!\n" +
            "Transaction ID: " +
            response.data.transactionId
        );

        setSelectedSlot(null);

        await fetchSlots();
        await fetchBookings();

        if (isAdmin) {
            await fetchAdminStats();
        }

        setActiveTab("bookings");

    } catch (error) {
        alert(
            error.response?.data?.message ||
            "Payment failed. Please try again."
        );

    } finally {
        setPaymentLoading(false);
    }
}

    // CANCEL BOOKING
    async function cancelBooking(bookingId) {
        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmCancel) return;

        try {
            const response = await API.patch(
                `/bookings/${bookingId}/cancel`,
                {},
                getAuthConfig()
            );

            alert(response.data.message);

            await fetchSlots();
            await fetchBookings();

            if (isAdmin) {
                await fetchAdminStats();
                await fetchAllBookings();
            }

        } catch (error) {
            console.log("CANCEL ERROR:", error);
            console.log("SERVER RESPONSE:", error.response?.data);
            console.log("STATUS CODE:", error.response?.status);

            alert(
                error.response?.data?.message ||
                error.message ||
                "Unable to cancel booking"
            );
        }
    }

    // ADD PARKING SLOT
    async function handleAddSlot(e) {
        e.preventDefault();

        try {
            const response = await API.post(
                "/admin/slots",
                {
                    slotNumber: newSlot.slotNumber,
                    location: newSlot.location,
                    hourlyRate: Number(newSlot.hourlyRate)
                },
                getAuthConfig()
            );

            alert(response.data.message);

            setNewSlot({
                slotNumber: "",
                location: "",
                hourlyRate: ""
            });

            await fetchAdminSlots();
            await fetchAdminStats();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to add parking slot."
            );
        }
    }

    // EDIT PARKING SLOT
    async function editSlot(slot) {
        const location = window.prompt(
            "Enter parking location:",
            slot.location
        );

        if (location === null) return;

        const hourlyRate = window.prompt(
            "Enter hourly rate:",
            slot.hourlyRate
        );

        if (hourlyRate === null) return;

        const status = window.prompt(
            "Enter status: available, booked, maintenance",
            slot.status
        );

        if (status === null) return;

        try {
            const response = await API.put(
                `/admin/slots/${slot._id}`,
                {
                    location,
                    hourlyRate: Number(hourlyRate),
                    status: status.toLowerCase().trim()
                },
                getAuthConfig()
            );

            alert(response.data.message);

            await fetchAdminSlots();
            await fetchAdminStats();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to update parking slot."
            );
        }
    }

    // DELETE PARKING SLOT
    async function deleteSlot(slotId) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this parking slot?"
        );

        if (!confirmed) return;

        try {
            const response = await API.delete(
                `/admin/slots/${slotId}`,
                getAuthConfig()
            );

            alert(response.data.message);

            await fetchAdminSlots();
            await fetchAdminStats();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to delete parking slot."
            );
        }
    }

    // OPEN ADMIN DASHBOARD
    async function openAdminDashboard(tab = "overview") {
        setShowAdmin(true);
        setActiveTab(tab);

        await Promise.all([
            fetchAdminStats(),
            fetchAdminSlots()
        ]);

        if (tab === "allBookings") {
            await fetchAllBookings();
        }
    }

    // LOGOUT
    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);

        setSlots([]);
        setBookings([]);
        setAdminBookings([]);

        setMessage("");
        setBookingError("");

        setActiveTab("parking");
        setShowAdmin(false);
    }


// LOGIN / REGISTER / PASSWORD RECOVERY PAGE
if (!token) {
    return (
        <div className="auth-page">
            <div className="auth-card">

                <h1>ParkSmart</h1>

                <p className="subtitle">
                    Smart Parking Management System
                </p>

                {/* LOGIN PAGE */}
                {authView === "login" && (
                    <>
                        <h2>
                            {isLogin ? "Welcome Back" : "Create Account"}
                        </h2>

                        <form onSubmit={handleSubmit}>

                            {!isLogin && (
                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            )}

                            <input
                                type="email"
                                placeholder="Email Address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />

                            <div className="password-container">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    minLength={6}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword ? "🙈" : "👁️"}
                                </button>
                            </div>

                            {isLogin && (
                                <p
                                    className="forgot-link"
                                    onClick={() => {
                                        setAuthView("forgot");
                                        setMessage("");
                                    }}
                                >
                                    Forgot Password?
                                </p>
                            )}

                            <button type="submit" disabled={loading}>
                                {loading
                                    ? "Please wait..."
                                    : isLogin
                                    ? "Login"
                                    : "Sign Up"}
                            </button>

                        </form>

                        <p className="switch-text">
                            {isLogin
                                ? "Don't have an account?"
                                : "Already have an account?"}

                            <button
                                type="button"
                                className="switch-button"
                                onClick={() => {
                                    setIsLogin(!isLogin);
                                    setMessage("");
                                    setPassword("");
                                }}
                            >
                                {isLogin ? "Sign Up" : "Login"}
                            </button>
                        </p>
                    </>
                )}

                {/* FORGOT PASSWORD PAGE */}
                {authView === "forgot" && (
                    <>
                        <h2>Forgot Password?</h2>

                        <p>
                            Enter your registered email address.
                            We'll send you a password reset link.
                        </p>

                        <form onSubmit={handleForgotPassword}>

                            <input
                                type="email"
                                placeholder="Registered Email Address"
                                value={forgotEmail}
                                onChange={(e) =>
                                    setForgotEmail(e.target.value)
                                }
                                required
                            />

                            <button type="submit" disabled={loading}>
                                {loading
                                    ? "Sending..."
                                    : "Send Reset Link"}
                            </button>

                        </form>

                        <button
                            type="button"
                            className="switch-button"
                            onClick={() => {
                                setAuthView("login");
                                setMessage("");
                            }}
                        >
                            Back to Login
                        </button>
                    </>
                )}

                {/* RESET PASSWORD PAGE */}
                {authView === "reset" && (
                    <>
                        <h2>Reset Your Password</h2>

                        <p>
                            Enter your new password below.
                        </p>

                        <form onSubmit={handleResetPassword}>

                            <input
                                type="password"
                                placeholder="New Password"
                                value={newPassword}
                                onChange={(e) =>
                                    setNewPassword(e.target.value)
                                }
                                minLength={6}
                                required
                            />

                            <input
                                type="password"
                                placeholder="Confirm New Password"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                minLength={6}
                                required
                            />

                            <button type="submit" disabled={loading}>
                                {loading
                                    ? "Resetting..."
                                    : "Reset Password"}
                            </button>

                        </form>

                        <button
                            type="button"
                            className="switch-button"
                            onClick={() => {
                                window.history.pushState({}, "", "/");
                                setAuthView("login");
                                setMessage("");
                            }}
                        >
                            Back to Login
                        </button>
                    </>
                )}

                {/* SUCCESS AND ERROR MESSAGES */}
                {message && (
                    <p className="message">
                        {message}
                    </p>
                )}

            </div>
        </div>
    );
}


    // MAIN DASHBOARD
    return (
        <div className="dashboard">

            {/* NAVBAR */}

            <nav className="navbar">

                <h2>ParkSmart</h2>

                <div className="nav-right">

                    <span>
                        Welcome, {user?.name || "User"}
                    </span>

                    {isAdmin && (
                        <button
                            onClick={() => {
                                if (showAdmin) {
                                    setShowAdmin(false);
                                    setActiveTab("parking");
                                } else {
                                    openAdminDashboard();
                                }
                            }}
                        >
                            {showAdmin
                                ? "User Dashboard"
                                : "Admin Panel"}
                        </button>
                    )}

                    <button onClick={handleLogout}>
                        Logout
                    </button>

                </div>

            </nav>

            {/* ADMIN DASHBOARD */}

            {showAdmin && isAdmin ? (

                <>

                    <section className="hero">

                        <h1>Admin Dashboard</h1>

                        <p>
                            Manage parking slots, bookings and
                            system statistics.
                        </p>

                    </section>

                    {/* ADMIN STATISTICS */}

                    <section className="stats">

                        <div className="stat-card">
                            <h3>{adminStats.totalSlots}</h3>
                            <p>Total Parking Slots</p>
                        </div>

                        <div className="stat-card">
                            <h3>{adminStats.availableSlots}</h3>
                            <p>Available Slots</p>
                        </div>

                        <div className="stat-card">
                            <h3>{adminStats.bookedSlots}</h3>
                            <p>Booked Slots</p>
                        </div>

                        <div className="stat-card">
                            <h3>{adminStats.totalBookings}</h3>
                            <p>Total Bookings</p>
                        </div>

                    </section>

                    <section className="parking-section admin-section">

                        {/* ADMIN TABS */}

                        <div className="dashboard-tabs">

                            <button
                                className={
                                    activeTab === "overview"
                                        ? "active-tab"
                                        : ""
                                }
                                onClick={() =>
                                    openAdminDashboard("overview")
                                }
                            >
                                Overview
                            </button>

                            <button
                                className={
                                    activeTab === "manageSlots"
                                        ? "active-tab"
                                        : ""
                                }
                                onClick={() =>
                                    openAdminDashboard("manageSlots")
                                }
                            >
                                Manage Slots
                            </button>

                            <button
                                className={
                                    activeTab === "allBookings"
                                        ? "active-tab"
                                        : ""
                                }
                                onClick={() =>
                                    openAdminDashboard("allBookings")
                                }
                            >
                                All Bookings
                            </button>

                            <button
                                className={
                                    activeTab === "scanner"
                                        ? "active-tab"
                                        : ""
                                }
                                onClick={() => setActiveTab("scanner")}
                            >
                                QR Scanner
                            </button>

                        </div>

                        {/* ADMIN OVERVIEW */}

                        {activeTab === "overview" && (

                            <div className="admin-content">

                                <h2>
                                    Welcome to ParkSmart Admin
                                </h2>

                                <p>
                                    Manage parking slots and monitor
                                    customer bookings from here.
                                </p>

                                <button
                                    className="book-button"
                                    onClick={() =>
                                        openAdminDashboard("manageSlots")
                                    }
                                >
                                    Manage Parking Slots
                                </button>

                            </div>

                        )}

                        {/* MANAGE PARKING SLOTS */}

                        {activeTab === "manageSlots" && (

                            <div className="admin-content">

                                <h2>Manage Parking Slots</h2>

                                <form
                                    className="admin-form"
                                    onSubmit={handleAddSlot}
                                >

                                    <input
                                        type="text"
                                        placeholder="Slot Number (e.g. P07)"
                                        value={newSlot.slotNumber}
                                        onChange={(e) =>
                                            setNewSlot({
                                                ...newSlot,
                                                slotNumber: e.target.value
                                            })
                                        }
                                        required
                                    />

                                    <input
                                        type="text"
                                        placeholder="Location"
                                        value={newSlot.location}
                                        onChange={(e) =>
                                            setNewSlot({
                                                ...newSlot,
                                                location: e.target.value
                                            })
                                        }
                                        required
                                    />

                                    <input
                                        type="number"
                                        placeholder="Hourly Rate (₹)"
                                        min="0"
                                        value={newSlot.hourlyRate}
                                        onChange={(e) =>
                                            setNewSlot({
                                                ...newSlot,
                                                hourlyRate: e.target.value
                                            })
                                        }
                                        required
                                    />

                                    <button type="submit">
                                        Add Parking Slot
                                    </button>

                                </form>

                                <div className="parking-grid">

                                    {slots.map(slot => (

                                        <div
                                            className={`parking-card ${slot.status}`}
                                            key={slot._id}
                                        >

                                            <h3>{slot.slotNumber}</h3>

                                            <p>{slot.location}</p>

                                            <p>
                                                ₹{slot.hourlyRate} / hour
                                            </p>

                                            <span className="status">
                                                {slot.status.toUpperCase()}
                                            </span>

                                            <div className="admin-actions">

                                                <button
                                                    onClick={() =>
                                                        editSlot(slot)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="delete-button"
                                                    onClick={() =>
                                                        deleteSlot(slot._id)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                                {slots.length === 0 && (
                                    <p>No parking slots found.</p>
                                )}

                            </div>

                        )}

                        {/* ALL CUSTOMER BOOKINGS */}

                        {activeTab === "allBookings" && (

                            <div className="admin-content">

                                <h2>All Customer Bookings</h2>

                                {adminLoading ? (

                                    <p>Loading bookings...</p>

                                ) : adminBookings.length === 0 ? (

                                    <p>No bookings found.</p>

                                ) : (

                                    <div className="parking-grid">

                                        {adminBookings.map(booking => (

                                            <div
                                                className="parking-card booked"
                                                key={booking._id}
                                            >

                                                <h3>
                                                    {booking.parking?.slotNumber ||
                                                        "Parking Slot"}
                                                </h3>

                                                <p>
                                                    Customer: {
                                                        booking.user?.name ||
                                                        "Unknown"
                                                    }
                                                </p>

                                                <p>
                                                    Email: {
                                                        booking.user?.email ||
                                                        "N/A"
                                                    }
                                                </p>

                                                <p>
                                                    Amount: ₹{booking.totalAmount}
                                                </p>

                                                <p>
                                                    Start: {
                                                        new Date(
                                                            booking.startTime
                                                        ).toLocaleString()
                                                    }
                                                </p>

                                                <p>
                                                    End: {
                                                        new Date(
                                                            booking.endTime
                                                        ).toLocaleString()
                                                    }
                                                </p>

                                                <span className="status">
                                                    {booking.status.toUpperCase()}
                                                </span>

                                                {booking.status === "confirmed" && (
                                                    <button
                                                        className="cancel-button"
                                                        onClick={() =>
                                                            cancelBooking(booking._id)
                                                        }
                                                    >
                                                        Cancel Booking
                                                    </button>
                                                       )}

                                        </div>

                                    ))}

                                </div>

                            )}

                        </div>

                    )}

                    {/* QR SCANNER */}

                    {activeTab === "scanner" && (
                        <div className="admin-content">
                            <QRScanner />
                        </div>
                    )}

                </section>

            </>

        ) : (

            /* USER DASHBOARD */

            <>

                <section className="hero">

                    <h1>Smart Parking Dashboard</h1>

                    <p>
                        Find and manage your parking slots easily.
                    </p>

                </section>

                {/* USER STATISTICS */}

                <section className="stats">

                    <div className="stat-card">
                        <h3>{slots.length}</h3>
                        <p>Total Slots</p>
                        </div>

                        <div className="stat-card">
                            <h3>
                                {slots.filter(
                                    slot => slot.status === "available"
                                ).length}
                            </h3>
                            <p>Available Slots</p>
                        </div>

                        <div className="stat-card">
                            <h3>
                                {slots.filter(
                                    slot => slot.status === "booked"
                                ).length}
                            </h3>
                            <p>Booked Slots</p>
                        </div>

                    </section>

                    <section className="parking-section">

                        {/* USER TABS */}

                        <div className="dashboard-tabs">

                            <button
                                className={
                                    activeTab === "parking"
                                        ? "active-tab"
                                        : ""
                                }
                                onClick={() =>
                                    setActiveTab("parking")
                                }
                            >
                                Parking Slots
                            </button>

                            <button
                                className={
                                    activeTab === "bookings"
                                        ? "active-tab"
                                        : ""
                                }
                                onClick={() =>
                                    setActiveTab("bookings")
                                }
                            >
                                My Bookings
                            </button>

                        </div>

                                {/* PAYMENT PAGE */}

{activeTab === "payment" && selectedSlot && (

    <div className="payment-container">

        <h2>Complete Your Payment</h2>

        <div className="payment-details">

            <h3>Booking Summary</h3>

            <p>
                Parking Slot: {selectedSlot.slotNumber}
            </p>

            <p>
                Location: {selectedSlot.location}
            </p>

            <p>
                Duration: 1 Hour
            </p>

            <p>
                Hourly Rate: ₹{selectedSlot.hourlyRate}
            </p>

            <h2>
                Total Amount: ₹{selectedSlot.hourlyRate}
            </h2>

        </div>

        <div className="payment-methods">

            <h3>Select Payment Method</h3>

            <label>
                <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={paymentMethod === "upi"}
                    onChange={() => setPaymentMethod("upi")}
                />
                UPI
            </label>

            <label>
                <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === "card"}
                    onChange={() => setPaymentMethod("card")}
                />
                Debit / Credit Card
            </label>

            <label>
                <input
                    type="radio"
                    name="payment"
                    value="cash"
                    checked={paymentMethod === "cash"}
                    onChange={() => setPaymentMethod("cash")}
                />
                Cash
            </label>

        </div>

        <p className="demo-payment-note">
            This is a simulated payment. No real money
            will be deducted.
        </p>

        <button
            className="book-button"
            onClick={completePayment}
            disabled={paymentLoading}
        >
            {paymentLoading
                ? "Processing Payment..."
                : `Pay ₹${selectedSlot.hourlyRate}`}
        </button>

        <button
            className="cancel-button"
            onClick={() => {
                setSelectedSlot(null);
                setActiveTab("parking");
            }}
            disabled={paymentLoading}
        >
            Back to Parking Slots
        </button>

    </div>

)}

                        {/* PARKING SLOTS */}

                        {activeTab === "parking" && (

                            <>

                                <h2>Available Parking Slots</h2>

                                <div className="parking-grid">

                                    {slots.map(slot => (

                                        <div
                                            className={`parking-card ${slot.status}`}
                                            key={slot._id}
                                        >

                                            <h3>{slot.slotNumber}</h3>

                                            <p>{slot.location}</p>

                                            <p>
                                                ₹{slot.hourlyRate} / hour
                                            </p>

                                            <span className="status">
                                                {slot.status.toUpperCase()}
                                            </span>

                                            {slot.status === "available" && (
                                                <button
                                                    className="book-button"
                                                    onClick={() =>
                                                        bookSlot(slot._id)
                                                    }
                                                >
                                                    Book Now
                                                </button>
                                            )}

                                            {slot.status === "booked" && (
                                                <button
                                                    className="book-button"
                                                    disabled
                                                >
                                                    Already Booked
                                                </button>
                                            )}

                                            {slot.status === "maintenance" && (
                                                <button
                                                    className="book-button"
                                                    disabled
                                                >
                                                    Under Maintenance
                                                </button>
                                            )}

                                        </div>

                                    ))}

                                </div>

                                {slots.length === 0 && (
                                    <p>No parking slots found.</p>
                                )}

                            </>

                        )}

                        {/* MY BOOKINGS */}

                        {activeTab === "bookings" && (

                            <>

                                <h2>My Bookings</h2>

                                {bookingLoading ? (

                                    <p>Loading your bookings...</p>

                                ) : bookingError ? (

                                    <div className="message error-message">

                                        <strong>Booking API Error:</strong>

                                        <p>{bookingError}</p>

                                        <button
                                            className="book-button"
                                            onClick={fetchBookings}
                                        >
                                            Retry
                                        </button>

                                    </div>

                                ) : bookings.length === 0 ? (

                                    <p>You have no bookings yet.</p>

                                ) : (

                                    <div className="parking-grid">

                                        {bookings.map(booking => (

                                            <div
                                                className="parking-card booked"
                                                key={booking._id}
                                            >

                                                <h3>
                                                    {booking.parking?.slotNumber ||
                                                        "Parking Slot"}
                                                </h3>

                                                <p>
                                                    Booking ID: {booking._id}
                                                </p>

                                                <p>
                                                    Amount: ₹{booking.totalAmount}
                                                </p>

                                                <p>
                                                    Start: {
                                                        new Date(
                                                            booking.startTime
                                                        ).toLocaleString()
                                                    }
                                                </p>

                                                <p>
                                                    End: {
                                                        new Date(
                                                            booking.endTime
                                                        ).toLocaleString()
                                                    }
                                                </p>

                                                <span className="status">
                                                    {booking.status.toUpperCase()}
                                                </span>

                                                {/* QR PARKING PASS */}

                                                {booking.status === "confirmed" && (

                                                    <div className="qr-pass">

                                                        <h3>Your Parking Pass</h3>

                                                        <QRCodeSVG
                                                            value={JSON.stringify({
                                                                bookingId: booking._id,
                                                                slot: booking.parking?.slotNumber,
                                                                startTime: booking.startTime,
                                                                endTime: booking.endTime,
                                                                amount: booking.totalAmount
                                                            })}
                                                            size={180}
                                                            level="H"
                                                        />

                                                        <p>
                                                            Show this QR code at parking entry.
                                                        </p>

                                                    </div>

                                                )}

                                                {/* CANCEL BOOKING */}

                                                {booking.status === "confirmed" && (

                                                    <button
                                                        className="cancel-button"
                                                        onClick={() =>
                                                            cancelBooking(booking._id)
                                                        }
                                                    >
                                                        Cancel Booking
                                                    </button>

                                                )}

                                            </div>

                                        ))}

                                    </div>

                                )}

                            </>

                        )}

                    </section>

                </>

            )}

        </div>
    );
}

export default App;
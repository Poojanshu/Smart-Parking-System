# 🚗 Smart Parking Management System

A web-based Smart Parking Management System designed to simplify parking slot management, online booking, simulated payments, and QR-based parking verification.

The project provides separate dashboards for users and administrators, making parking management easier, faster, and more organized.

## 🌟 Features

### 👤 User Features
- User registration and login
- Forgot password and password reset
- View available parking slots
- Book parking slots
- View booking history
- Cancel bookings
- Simulated payment through UPI, Debit/Credit Card, and Cash
- Generate QR code parking passes

### 🛠️ Admin Features
- Admin login and dashboard
- View parking and booking statistics
- Manage parking slots
- View all bookings
- Scan and verify QR parking passes

### 💳 Payment System
- Simulated payment processing
- Multiple payment methods
- Automatic booking confirmation after successful demo payment
- No real money is deducted

## 🧰 Technologies Used

| Frontend | Backend | Database |
|---|---|---|
| React.js | Node.js | MongoDB |
| CSS | Express.js | Mongoose |
| JavaScript | JWT Authentication | |
| Axios | bcryptjs | |

**Additional Libraries:**
- QRCode React
- html5-qrcode
- Nodemailer

## 📁 Project Structure

```text
Smart-Parking-System/
│
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Poojanshu/Smart-Parking-System.git
```

### 2. Navigate to the Project

```bash
cd Smart-Parking-System
```

### 3. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure your MongoDB connection, JWT secret, and email credentials according to the environment variable names used in your backend code.

Never upload your `.env` file to GitHub.

Start the backend:

```bash
node server.js
```

### 4. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔐 Security Notes

- Passwords are hashed before storage.
- JWT is used for authentication.
- Environment variables are used for sensitive configuration.
- Never share database passwords, email app passwords, or secret keys publicly.

## 💡 Project Purpose

This project demonstrates how modern web technologies can be used to develop a parking management solution with authentication, booking management, QR code verification, and payment simulation.

## ⚠️ Disclaimer

This project is developed for educational and demonstration purposes. The payment functionality is simulated and is not connected to a real payment gateway.

## 👨‍💻 Developer

**Poojanshu Sharma**

⭐ If you find this project interesting, consider giving the repository a star!

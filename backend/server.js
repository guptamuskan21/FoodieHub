
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

// Import routes
const authRoutes = require("./routes/authRoutes");
const protectedRoutes = require("./routes/protectedRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");
const foodRoutes = require("./routes/foodRoutes");
const orderRoutes = require("./routes/orderRoutes");

// Initialize Express
const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "https://foodiehub-oqrd.onrender.com",
  "http://127.0.0.1:5500",
  "http://localhost:5500"
];

// CORS configuration
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  }
}));

// Middleware
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/protected", protectedRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/orders", orderRoutes);

// Server port
const PORT = process.env.PORT || 5000;

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");
    console.log("Database: foodiehub");
  })
  .catch((error) => {
    console.error("MongoDB Connection Failed:", error.message);
  });

// Root route
app.get("/", (req, res) => {
  res.send("FoodieHub Backend is running!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FoodieHub API is healthy",
    status: "Running"
  });
});

// Database status
app.get("/api/db-status", (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,
    database: connected ? "Connected" : "Disconnected",
    name: mongoose.connection.name || "foodiehub"
  });
});

// Start server
app.listen(PORT, () => {
  console.log("----------------------------------");
  console.log("FoodieHub Backend Started");
  console.log(`Server running on port ${PORT}`);
  console.log(`http://localhost:${PORT}`);
  console.log("----------------------------------");
});

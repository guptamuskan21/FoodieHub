
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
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

// Trust one reverse proxy (Render)
app.set("trust proxy", 1);

// Security headers
app.use(helmet());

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
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Request body limit
app.use(express.json({ limit: "100kb" }));

// Root route
app.get("/", (req, res) => {
  res.status(200).send("FoodieHub Backend is running!");
});

// Health check
app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,
    message: connected
      ? "FoodieHub API is healthy"
      : "Database connection unavailable",
    status: connected ? "Running" : "Unavailable"
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/protected", protectedRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/orders", orderRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found."
  });
});

// Centralized error handler
app.use((error, req, res, next) => {
  console.error("Server Error:", error.message);

  if (error.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed."
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large."
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error."
  });
});

// Server port
const PORT = process.env.PORT || 5000;

// Connect to MongoDB before starting server
const startServer = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing.");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing.");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB Connected Successfully!");
    console.log("Database connection established.");

    app.listen(PORT, () => {
      console.log("----------------------------------");
      console.log("FoodieHub Backend Started");
      console.log(`Server running on port ${PORT}`);
      console.log("----------------------------------");
    });

  } catch (error) {
    console.error("Backend startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

const express = require("express");
const mongoose = require("mongoose");
const Restaurant = require("../models/Restaurant");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// Only approved fields can be created or updated.
const ALLOWED_FIELDS = [
  "name",
  "description",
  "image",
  "cuisine",
  "deliveryTime",
  "deliveryFee",
  "isActive",
];

// Extract only approved fields
const getAllowedFields = (body) => {
  const data = {};

  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = body[field];
    }
  }

  return data;
};

// Validate request body
const validateRestaurantBody = (body) => {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return "Invalid request body.";
  }

  const data = getAllowedFields(body);

  if (Object.keys(data).length === 0) {
    return "No valid restaurant fields provided.";
  }

  return null;
};

// GET ALL RESTAURANTS (Public)
router.get("/", async (req, res) => {
  try {
    const restaurants = await Restaurant.find();

    return res.status(200).json({
      success: true,
      count: restaurants.length,
      restaurants,
    });
  } catch (error) {
    console.error("Fetch restaurants error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch restaurants.",
    });
  }
});

// GET RESTAURANT BY ID (Public)
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      restaurant,
    });
  } catch (error) {
    console.error("Get restaurant error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch restaurant.",
    });
  }
});

// CREATE RESTAURANT (Admin Only)
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const validationError = validateRestaurantBody(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const restaurantData = getAllowedFields(req.body);
    const restaurant = await Restaurant.create(restaurantData);

    return res.status(201).json({
      success: true,
      message: "Restaurant created successfully.",
      restaurant,
    });
  } catch (error) {
    console.error("Create restaurant error:", error);

    return res.status(400).json({
      success: false,
      message: "Failed to create restaurant. Check the provided fields.",
    });
  }
});

// UPDATE RESTAURANT (Admin Only)
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const validationError = validateRestaurantBody(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const restaurantData = getAllowedFields(req.body);

    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { $set: restaurantData },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Restaurant updated successfully.",
      restaurant,
    });
  } catch (error) {
    console.error("Update restaurant error:", error);

    return res.status(400).json({
      success: false,
      message: "Failed to update restaurant. Check the provided fields.",
    });
  }
});

// DELETE RESTAURANT (Admin Only)
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Restaurant deleted successfully.",
    });
  } catch (error) {
    console.error("Delete restaurant error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete restaurant.",
    });
  }
});

module.exports = router;

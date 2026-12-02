
const express = require("express");
const Food = require("../models/Food");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// GET ALL FOOD ITEMS (Public)
// Supports category, restaurant, and search filters
router.get("/", async (req, res) => {
  try {
    const { category, restaurant, search } = req.query;

    let filter = {};

    if (category) filter.category = category;
    if (restaurant) filter.restaurant = restaurant;
    if (search) filter.name = { $regex: search, $options: "i" };

    const foods = await Food.find(filter).populate("restaurant", "name cuisine");

    res.status(200).json({
      success: true,
      count: foods.length,
      foods,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch food items",
    });
  }
});

// GET FOOD BY ID (Public)
router.get("/:id", async (req, res) => {
  try {
    const food = await Food.findById(req.params.id).populate(
      "restaurant",
      "name cuisine"
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found",
      });
    }

    res.status(200).json({
      success: true,
      food,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid food ID",
    });
  }
});

// CREATE FOOD (Admin Only)
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const food = await Food.create(req.body);

    res.status(201).json({
      success: true,
      message: "Food item created successfully",
      food,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to create food item",
      error: error.message,
    });
  }
});

// UPDATE FOOD (Admin Only)
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Food item updated successfully",
      food,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update food item",
      error: error.message,
    });
  }
});

// DELETE FOOD (Admin Only)
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Food item deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to delete food item",
    });
  }
});

module.exports = router;

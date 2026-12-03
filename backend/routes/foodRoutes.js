
const express = require("express");
const mongoose = require("mongoose");
const Food = require("../models/Food");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// Only these fields can be changed through admin requests.
// Rating is deliberately excluded because it should not be
// arbitrarily changed through the food management API.
const ALLOWED_FIELDS = [
  "name",
  "description",
  "image",
  "price",
  "category",
  "restaurant",
  "isVeg",
  "isAvailable",
];

// Pick only approved fields from the request body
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
const validateFoodBody = (body) => {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return "Invalid request body.";
  }

  const data = getAllowedFields(body);

  if (Object.keys(data).length === 0) {
    return "No valid food fields provided.";
  }

  if (
    data.restaurant !== undefined &&
    !mongoose.isValidObjectId(data.restaurant)
  ) {
    return "Invalid restaurant ID.";
  }

  return null;
};

// Escape special regex characters in search input
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// GET ALL FOOD ITEMS (Public)
router.get("/", async (req, res) => {
  try {
    const { category, restaurant, search } = req.query;

    const filter = {};

    if (category) {
      if (typeof category !== "string" || category.length > 80) {
        return res.status(400).json({
          success: false,
          message: "Invalid category filter.",
        });
      }

      filter.category = category;
    }

    if (restaurant) {
      if (!mongoose.isValidObjectId(restaurant)) {
        return res.status(400).json({
          success: false,
          message: "Invalid restaurant ID.",
        });
      }

      filter.restaurant = restaurant;
    }

    if (search) {
      if (typeof search !== "string" || search.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Search query is too long or invalid.",
        });
      }

      filter.name = {
        $regex: escapeRegex(search),
        $options: "i",
      };
    }

    const foods = await Food.find(filter).populate(
      "restaurant",
      "name cuisine"
    );

    return res.status(200).json({
      success: true,
      count: foods.length,
      foods,
    });
  } catch (error) {
    console.error("Fetch foods error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch food items.",
    });
  }
});

// GET FOOD BY ID (Public)
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const food = await Food.findById(req.params.id).populate(
      "restaurant",
      "name cuisine"
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      food,
    });
  } catch (error) {
    console.error("Get food error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch food item.",
    });
  }
});

// CREATE FOOD (Admin Only)
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const validationError = validateFoodBody(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const foodData = getAllowedFields(req.body);
    const food = await Food.create(foodData);

    return res.status(201).json({
      success: true,
      message: "Food item created successfully.",
      food,
    });
  } catch (error) {
    console.error("Create food error:", error);

    return res.status(400).json({
      success: false,
      message: "Failed to create food item. Check the provided fields.",
    });
  }
});

// UPDATE FOOD (Admin Only)
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const validationError = validateFoodBody(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const foodData = getAllowedFields(req.body);

    const food = await Food.findByIdAndUpdate(
      req.params.id,
      { $set: foodData },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Food item updated successfully.",
      food,
    });
  } catch (error) {
    console.error("Update food error:", error);

    return res.status(400).json({
      success: false,
      message: "Failed to update food item. Check the provided fields.",
    });
  }
});

// DELETE FOOD (Admin Only)
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const food = await Food.findByIdAndDelete(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Food item deleted successfully.",
    });
  } catch (error) {
    console.error("Delete food error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete food item.",
    });
  }
});

module.exports = router;

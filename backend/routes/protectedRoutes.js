
const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Protected profile route
router.get("/profile", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You have accessed a protected route!",
    user: req.user,
  });
});

module.exports = router;

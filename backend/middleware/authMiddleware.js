
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    // Ensure JWT secret is configured
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing.");

      return res.status(500).json({
        success: false,
        message: "Authentication service is unavailable.",
      });
    }

    // Validate Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !/^Bearer\s+\S+$/i.test(authHeader)) {
      return res.status(401).json({
        success: false,
        message: "Access denied. A valid authentication token is required.",
      });
    }

    // Extract token
    const token = authHeader.split(/\s+/)[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Validate required token payload
    if (
      !decoded ||
      typeof decoded.userId !== "string" ||
      !["user", "admin"].includes(decoded.role)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    // Attach authenticated user information
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
};

module.exports = authMiddleware;

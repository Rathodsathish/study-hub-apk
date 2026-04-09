const jwt = require("jsonwebtoken");
const User = require("../models/User");


// ─────────────────────────────────────────
// Protect routes (JWT authentication)
// ─────────────────────────────────────────
const protect = async (req, res, next) => {

  try {

    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token provided"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Account has been deactivated"
      });
    }

    req.user = user;

    next();

  } catch (error) {

    return res.status(401).json({
      success: false,
      message: "Not authorized, invalid token"
    });

  }

};



// ─────────────────────────────────────────
// Role Authorization (multiple roles)
// Example: authorize("teacher","admin")
// ─────────────────────────────────────────
const authorize = (...roles) => {

  return (req, res, next) => {

    if (!roles.includes(req.user.role)) {

      return res.status(403).json({
        success: false,
        message: "Access denied: insufficient permissions"
      });

    }

    next();

  };

};



// ─────────────────────────────────────────
// Require single role (for old routes)
// Example: requireRole("teacher")
// ─────────────────────────────────────────
const requireRole = (role) => {

  return (req, res, next) => {

    if (!req.user || req.user.role !== role) {

      return res.status(403).json({
        success: false,
        message: "Access denied"
      });

    }

    next();

  };

};


module.exports = {
  protect,
  authorize,
  requireRole
};
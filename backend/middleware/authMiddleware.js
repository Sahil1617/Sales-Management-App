const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-passwordHash");

    if (!req.user) {
      return res.status(404).json({ message: "User not found" });
    }

    next();
  } catch (err) {
    console.error(err);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// Restrict access to only users with role 'sales'
const salesOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "sales") {
    return res.status(403).json({ message: "Access denied: Sales members only" });
  }
  next();
};

// Restrict access to only users with role 'manager'
const managerOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "manager") {
    return res.status(403).json({ message: "Access denied: Managers only" });
  }
  next();
};

module.exports = { protect, salesOnly, managerOnly };

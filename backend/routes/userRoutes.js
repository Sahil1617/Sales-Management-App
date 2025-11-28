// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const adminController = require("../controllers/adminController"); 
const User = require("../models/User");

router.post("/me/location", protect, adminController.updateMyLocation);

router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('name phone email');
  res.json(user);
});

module.exports = router;

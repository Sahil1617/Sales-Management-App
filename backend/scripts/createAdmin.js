// scripts/createAdmin.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// Load User Model
const User = require("../models/User");

// MongoDB connect
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(async () => {
    console.log("MongoDB connected");

    // Admin details
    const adminData = {
      name: "Admin",
      email: "admin@gmail.com",
      passwordHash: "Admin@123", // You can change this
      role: "admin"
    };

    // Check if admin already exists
    const existing = await User.findOne({ email: adminData.email });
    if (existing) {
      console.log("Admin already exists!");
      return process.exit(0);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    adminData.passwordHash = await bcrypt.hash(adminData.passwordHash, salt);

    // Create admin
    await User.create(adminData);

    console.log("Admin created successfully!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Error:", err);
    process.exit(1);
  });

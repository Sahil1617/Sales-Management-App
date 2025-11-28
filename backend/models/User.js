// models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["sales", "manager", "admin"], default: "sales" },
  // For sales members: assigned manager (User with role 'manager')
  manager: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  otp: String,
  otpExpires: Date,

  companiesVisited: {
    type: Number,
    default: 0
  },
  totalVisits: {
    type: Number,
    default: 0
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  
  // NEW: last known live location (optional)
  lastLocation: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
    },
    coordinates: {
      type: [Number], // [lng, lat]
      default: [0, 0],
    },
    updatedAt: Date,
  },
}, { timestamps: true });

userSchema.index({ role: 1, manager: 1 });
userSchema.index({ lastLocation: "2dsphere" });

module.exports = mongoose.model("User", userSchema);

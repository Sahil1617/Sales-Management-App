const express = require("express");
const router = express.Router();
const { protect, managerOnly } = require("../middleware/authMiddleware");
const User = require("../models/User");
const SalesJourney = require("../models/SalesJourney");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

router.use(protect, managerOnly);

// POST /api/manager/members/create - create a new sales member under current manager
router.post("/members/create", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "name, email and password are required" });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already registered" });

    const hash = await bcrypt.hash(password, 12);
    const user = new User({ name, email, phone, passwordHash: hash, role: "sales", manager: req.user._id });
    await user.save();

    res.json({ message: "Sales member created", user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/manager/members - list sales members managed by current manager
router.get("/members", async (req, res) => {
  try {
    const members = await User.find({ role: "sales", manager: req.user._id })
      .select("-passwordHash -otp -otpExpires")
      .lean();
    res.json({ members });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/manager/available-members - list unassigned sales members (no manager)
router.get("/available-members", async (req, res) => {
  try {
    const members = await User.find({ role: "sales", $or: [{ manager: { $exists: false } }, { manager: null }] })
      .select("-passwordHash -otp -otpExpires")
      .lean();
    res.json({ members });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/manager/members/assign - assign sales members to current manager
// Body: { memberIds: [userId, ...] }
router.post("/members/assign", async (req, res) => {
  try {
    const { memberIds } = req.body;
    if (!Array.isArray(memberIds) || memberIds.length === 0) {
      return res.status(400).json({ message: "memberIds array required" });
    }
    await User.updateMany(
      { _id: { $in: memberIds }, role: "sales" },
      { $set: { manager: req.user._id } }
    );
    res.json({ message: "Members assigned to manager" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/manager/members/unassign - remove members from current manager
// Body: { memberIds: [userId, ...] }
router.post("/members/unassign", async (req, res) => {
  try {
    const { memberIds } = req.body;
    if (!Array.isArray(memberIds) || memberIds.length === 0) {
      return res.status(400).json({ message: "memberIds array required" });
    }
    await User.updateMany(
      { _id: { $in: memberIds }, role: "sales", manager: req.user._id },
      { $unset: { manager: "" } }
    );
    res.json({ message: "Members unassigned from manager" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/manager/members/assign-existing - assign existing sales members by email
// Body: { emails: [email1, email2, ...] }
router.post("/members/assign-existing", async (req, res) => {
  try {
    const { emails } = req.body;
    if (!Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({ message: "emails array required" });
    }
    const users = await User.find({ role: "sales", email: { $in: emails } }).select("_id email");
    if (users.length === 0) return res.status(404).json({ message: "No matching sales members found" });

    await User.updateMany(
      { _id: { $in: users.map(u => u._id) }, role: "sales" },
      { $set: { manager: req.user._id } }
    );

    res.json({ message: "Existing members assigned", count: users.length, assignedEmails: users.map(u => u.email) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/manager/reports/summary - dashboard summary for managed members
router.get("/reports/summary", async (req, res) => {
  try {
    const managedIds = await User.find({ role: "sales", manager: req.user._id }).distinct("_id");

    const totalMembers = managedIds.length;
    const totalJourneys = await SalesJourney.countDocuments({ salesMember: { $in: managedIds } });
    const totalVisits = await SalesJourney.countDocuments({ salesMember: { $in: managedIds }, attendanceMarked: true });

    const companyData = await SalesJourney.aggregate([
      { $match: { salesMember: { $in: managedIds } } },
      {
        $group: {
          _id: "$companyName",
          visits: { $sum: { $cond: ["$attendanceMarked", 1, 0] } },
          uniqueSales: { $addToSet: "$salesMember" }
        }
      },
      { $project: { company: "$_id", visits: 1, totalMembers: { $size: "$uniqueSales" }, _id: 0 } }
    ]);

    res.json({ totals: { totalMembers, totalJourneys, totalVisits }, companyData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/manager/reports/member/:salesId - per-salesmember report (restricted to managed), admin-like structure
router.get("/reports/member/:salesId", async (req, res) => {
  try {
    const { salesId } = req.params;
    const { from, to } = req.query;
    if (!mongoose.Types.ObjectId.isValid(salesId)) return res.status(400).json({ message: "Invalid id" });

    const salesUser = await User.findOne({ _id: salesId, role: "sales", manager: req.user._id }).select("name email phone");
    if (!salesUser) return res.status(404).json({ message: "Sales member not found or not managed by you" });

    const match = { salesMember: new mongoose.Types.ObjectId(salesId) };
    if (from || to) {
      match.createdAt = {};
      if (from) match.createdAt.$gte = new Date(from);
      if (to) { const t = new Date(to); t.setHours(23,59,59,999); match.createdAt.$lte = t; }
    }

    const clientsVisited = await SalesJourney.find({ ...match, attendanceMarked: true })
      .select("companyName clientName clientEmail clientPhone budget location feedback requirementOption quoteSentAt attendanceMarked attendanceLocation attendanceMarkedAt requirements createdAt")
      .sort({ createdAt: -1 });
    const totalVisited = clientsVisited.length;

    const weeklyPipeline = [
      { $match: match },
      { $project: { clientName: 1, clientEmail:1, clientPhone:1, budget:1, feedback:1, requirementOption:1, quoteSentAt:1, attendanceMarked:1, attendanceLocation:1, attendanceMarkedAt:1, requirements:1, createdAt:1,
          year: { $isoWeekYear: "$createdAt" }, week: { $isoWeek: "$createdAt" } } },
      { $group: { _id: { year: "$year", week: "$week" }, count: { $sum: 1 }, clients: { $push: { clientName:"$clientName", email:"$clientEmail", phone:"$clientPhone", budget:"$budget", feedback:"$feedback", requirementOption:"$requirementOption", quote:"$quoteSentAt", attendanceMarked:"$attendanceMarked", attendanceLocation:"$attendanceLocation", attendanceMarkedAt:"$attendanceMarkedAt", requirements:"$requirements", createdAt:"$createdAt" } } } },
      { $sort: { "_id.year": -1, "_id.week": -1 } }
    ];
    const weekly = await SalesJourney.aggregate(weeklyPipeline);

    res.json({ memberName: salesUser.name, totalVisited, clientsVisited, weekly });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

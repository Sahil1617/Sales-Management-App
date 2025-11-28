// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");

// additional admin-only middleware
const ensureAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") return res.status(403).json({ message: "Admin only" });
  next();
};

router.use(protect); // attach user for all routes

// Managers list
router.get("/managers", ensureAdmin, adminController.getManagers);

// Members list
router.get("/members", ensureAdmin, adminController.getAllMembers);
router.get("/members/active", ensureAdmin, adminController.getActiveMembers);
router.get("/members/inactive", ensureAdmin, adminController.getInactiveMembers);

// Live location for a single sales member
router.get("/live-location/:salesId", ensureAdmin, adminController.getLiveLocation);

// Stats / Home
router.get("/stats", ensureAdmin, adminController.getStats);

// Companies list
router.get("/companies", ensureAdmin, adminController.getCompanies);

router.get("/companiess", ensureAdmin, adminController.getCompaniesWithClients);
// Journeys grouped by sales member
router.get("/journeys-by-member", ensureAdmin, adminController.getJourneysByMember);

// Member report
router.get("/reports/:salesId", ensureAdmin, adminController.getMemberReport);

router.get("/report", ensureAdmin, adminController.getDashboardReports);

// Delete a member
router.delete("/members/:salesId", ensureAdmin, adminController.deleteMember);

module.exports = router;

const express = require("express");
const SalesJourney = require("../models/SalesJourney");
const { protect, salesOnly } = require("../middleware/authMiddleware");
const { sendEmail } = require("../utils/emailService");
const { createAndSendQuote } = require("../utils/quoteService");
const fetch = require('node-fetch').default;
const fs = require("fs");
const path = require("path");

const router = express.Router();

const REQUIREMENT_PRICES = {
  "Web Development": { min: 50000, max: 60000 },
  "App Development": { min: 60000, max: 65000 },
  "IoT": { min: 70000, max: 80000 },
  "UI/UX": { min: 30000, max: 45000 },
  "AI/ML": { min: 80000, max: 90000 },
  "ERP & CRM Systems": { min: 90000, max: 95000 },
  "Custom Software Development": { min: 100000, max: 120000 },
  "MVP to Product": { min: 40000, max: 50000 },
};

const getRequirementAveragePrice = (option) => {
  const range = REQUIREMENT_PRICES[option];
  if (!range) return 0;
  return Math.round((range.min + range.max) / 2);
};

// Helpers for current month and week ranges
const getCurrentMonthRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return [start, end];
};

const getCurrentWeekRange = () => {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const day = start.getDay(); // 0 (Sun) .. 6 (Sat)
  start.setDate(start.getDate() - day); // start of week: Sunday
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return [start, end];
};

/**
 * @route   POST /api/sales-journey
 * @desc    Create a sales journey (Sales member only)
 * @access  Private
 */
router.post("/", protect, salesOnly, async (req, res) => {
  try {
    const { companyName, clientName, clientEmail, clientPhone, location, requirementOption, requirements, budget, gstNo, products = [] } = req.body;

    if (!companyName || !clientName || !clientEmail || !clientPhone || !location || !requirementOption || !requirements || !gstNo) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const requirementPriceRange = REQUIREMENT_PRICES[requirementOption];
    const requirementPrice = getRequirementAveragePrice(requirementOption);

    const journey = await SalesJourney.create({
      salesMember: req.user._id,
      companyName,
      clientName,
      clientEmail,
      clientPhone,
      location,
      requirementOption,
      requirements,
      budget,
      products,
      requirementPrice,
      requirementPriceRange,
      gstNo
    });

    res.status(201).json({
      message: "Sales journey created successfully",
      journey,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * ✅ 1. Mark Attendance
 * PATCH /api/sales-journey/:id/attendance
 */
router.patch("/:id/attendance", protect, salesOnly, async (req, res) => {
  try {
    const journey = await SalesJourney.findOne({
      _id: req.params.id,
      salesMember: req.user._id,
    });
    if (!journey) return res.status(404).json({ message: "Journey not found" });

    const { lat, lng } = req.body;
    let address = "";

    if (lat && lng) {
      // Reverse geocode using OpenStreetMap Nominatim
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
      const geoRes = await fetch(url, { headers: { "User-Agent": "AdmarkApp/1.0" } });
      const geoData = await geoRes.json();
      address = geoData.display_name || "";
    }

    journey.attendanceMarked = true;
    journey.attendanceMarkedAt = new Date();
    journey.attendanceLocation = {
      lat,
      lng,
      markedAt: new Date(),
      address,
    };
    await journey.save();

    res.json({ message: "Attendance marked", journey });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * ✅ 2. Close Meeting
 * PATCH /api/sales-journey/:id/close
 */
router.patch("/:id/close", protect, salesOnly, async (req, res) => {
  try {
    const journey = await SalesJourney.findOne({
      _id: req.params.id,
      salesMember: req.user._id,
    });
    if (!journey) return res.status(404).json({ message: "Journey not found" });

    if (!journey.attendanceMarked) {
      return res
        .status(400)
        .json({ message: "You must mark attendance before closing the meet" });
    }

    journey.meetClosed = true;
    journey.meetClosedAt = new Date();
    await journey.save();

    res.json({ message: "Meet closed successfully", journey });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * ✅ 3. Add Final Requirements & Feedback (after meet closure)
 * PATCH /api/sales-journey/:id/feedback
 */
router.patch("/:id/feedback", protect, salesOnly, async (req, res) => {
  try {
    const { finalRequirements, feedback, clientName } = req.body;
    const journey = await SalesJourney.findOne({
      _id: req.params.id,
      salesMember: req.user._id,
    });

    if (!journey) return res.status(404).json({ message: "Journey not found" });
    if (!journey.meetClosed) {
      return res.status(400).json({
        message: "You must close the meet before adding feedback",
      });
    }

    journey.finalRequirements = finalRequirements;
    journey.feedback = feedback;
    if (clientName) journey.clientName = clientName;

    await journey.save();

    res.json({ message: "Feedback saved successfully", journey });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * ✅ 4. Generate Quote (Upload PDF)
 * PATCH /api/sales-journey/:id/quote
 * This example expects a file URL from frontend (S3/ImageKit)
 */
router.post("/:id/generate-quote", protect, salesOnly, async (req, res) => {
  try {
    const journey = await SalesJourney.findOne({
      _id: req.params.id,
      salesMember: req.user._id,
    }).populate("salesMember", "name email");

    if (!journey) {
      return res.status(404).json({ message: "Journey not found" });
    }

    if (!journey.feedback || !journey.finalRequirements) {
      return res.status(400).json({ message: "Please submit feedback and final requirements before generating a quote." });
    }

      const quoteSummary = [
        `Quote for ${journey.companyName}`,
        "",
        `Client Name: ${journey.clientName}`,
        `Client Email: ${journey.clientEmail}`,
        `Client Phone: ${journey.clientPhone}`,
        `Location: ${journey.location}`,
        "",
        `Requirement: ${journey.requirementOption}`,
        `Brief Description of Requirements:${journey.requirements}`,
        `Quoted Price: ₹${journey.requirementPriceRange?.toLocaleString("en-IN") || "N/A"}`,
        `Client Budget: ₹${journey.budget?.toLocaleString("en-IN") || "N/A"}`,
        "",
        `Final Requirements:\n${journey.finalRequirements}`,

        `Additional Feedback:\n${journey.feedback}`,
        "",
        "Thank you for choosing AdMark Solutions."
      ].join("\n");

    const recipients = [
      journey.clientEmail,
      journey.salesMember?.email,
    ].filter(Boolean);

    if (recipients.length === 0) {
      return res.status(400).json({ message: "No recipient email addresses available." });
    }

    await sendEmail({
      to: recipients,
      subject: `Quote for ${journey.companyName}`,
      text: quoteSummary,
    });

    journey.quoteSentAt = new Date();
    await journey.save();

    res.json({
      message: "Quote emailed successfully to client and sales member.",
      quoteSummary,
    });
  } catch (err) {
    console.error("Failed to send quote email:", err);
    res.status(500).json({ message: "Server error while sending quote email." });
  }
});

/**
 * POST /api/sales-journey/:id/send-quote
 */
router.post("/:id/send-quote", protect, salesOnly, async (req, res) => {
  try {
    const journey = await SalesJourney.findOne({
      _id: req.params.id,
      salesMember: req.user._id,
    }).populate("salesMember", "name email");

    if (!journey) return res.status(404).json({ message: "Journey not found" });

    const {
      finalBudget = 0,
      paymentMode = "one-time",
      installments = 0,
      installmentSchedule = "",
      otherServices = [],
      note = "",
      requirements: sentRequirements,
      requirementOption: sentOption,
      offerTitle = "",
      offerExpiry = "",
      discountPercent = 0,
      // new fields from SendQuoteModal
      discountType = 'percent',
      discountValue = 0,
      installmentAmounts = [],
      installmentDates = [],
      dealAmount = null,
    } = req.body;

    const parsedDiscount = Number(discountPercent) || 0;
    const budget = Number(finalBudget) || 0;
    const discounted = Math.max(0, budget * (1 - parsedDiscount / 100));
    const computedDeal = dealAmount
      ? Number(dealAmount)
      : Number((discounted * 0.1 + discounted).toFixed(2)); // GST 10%

    // Use centralized quote service to build PDF (Puppeteer) and send email
    const quoteResult = await createAndSendQuote(journey, {
      finalBudget: finalBudget,
      paymentMode,
      installments,
      installmentSchedule,
      otherServices,
      note,
      requirements: sentRequirements,
      requirementOption: sentOption,
      offerTitle,
      offerExpiry,
      discountType,
      discountValue,
      installmentAmounts,
      installmentDates,
      discountPercent: parsedDiscount,
      dealAmount: computedDeal,
    });

    journey.quoteFileUrl = quoteResult.pdfUrl;
    journey.quoteSentAt = quoteResult.generatedAt || new Date();
    journey.quoteDetails = {
      finalBudget: budget,
      discountPercent: parsedDiscount,
      dealAmount: computedDeal,
      offerTitle: offerTitle || null,
      offerExpiry: offerExpiry || null,
      otherServices,
      note,
      quoteNumber: quoteResult.quoteNumber,
    };
    await journey.save();

    return res.json({
      message: "Official quotation sent successfully",
      journey,
      quoteNumber: quoteResult.quoteNumber,
      pdfUrl: journey.quoteFileUrl,
    });
  } catch (err) {
    console.error("send-quote error", err);
    res.status(500).json({ message: "Server error sending quote", error: err.message });
  }
});

/**
 * ✅ 5. Get all journeys for logged-in sales member
 * GET /api/sales-journey
 */
router.get("/", protect, salesOnly, async (req, res) => {
  try {
    const journeys = await SalesJourney.find({ salesMember: req.user._id })
      .sort({ createdAt: -1 });

    res.json({ journeys });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


/**
 * ✅ 6. Update live location of current journey
 * PATCH /api/sales-journey/:id/location
 * Body: { lat, lng }
 */
router.patch("/:id/location", protect, salesOnly, async (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (typeof lat !== "number" || typeof lng !== "number") {
      return res.status(400).json({ message: "Latitude and longitude are required" });
    }

    const journey = await SalesJourney.findOne({
      _id: req.params.id,
      salesMember: req.user._id,
    });
    if (!journey) return res.status(404).json({ message: "Journey not found" });

    journey.currentLocation = { lat, lng, updatedAt: new Date() };
    await journey.save();

    res.json({ message: "Location updated", currentLocation: journey.currentLocation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.patch('/:id/route', async (req, res) => {
  try {
    const journey = await SalesJourney.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          route: req.body
        }
      },
      { new: true }
    );
    res.json(journey);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/sales-dashboard-stats
 * Returns stats for the sales dashboard
 */
router.get("/dashboard-stats", protect, salesOnly, async (req, res) => {
  try {
    // Total journeys (clients) created by this sales member
    const totalClients = await SalesJourney.countDocuments({ salesMember: req.user._id });
    
    // My clients (same as totalClients, or you can remove this field)
    const myClients = totalClients;

    // Total visits done by this user (attendanceMarked)
    const totalVisits = await SalesJourney.countDocuments({
      salesMember: req.user._id,
      attendanceMarked: true,
    });

    const [currentMonthStart, currentMonthEnd] = getCurrentMonthRange();
    const [currentWeekStart, currentWeekEnd] = getCurrentWeekRange();

    // Pie chart: requirementOption distribution for this user
    const pieAgg = await SalesJourney.aggregate([
      { $match: { salesMember: req.user._id } },
      { $group: { _id: "$requirementOption", value: { $sum: 1 } } },
      { $project: { name: "$_id", value: 1, _id: 0 } },
    ]);

    const monthlyTargetCompleted = await SalesJourney.countDocuments({
      salesMember: req.user._id,
      meetClosed: true,
      meetClosedAt: { $gte: currentMonthStart, $lte: currentMonthEnd },
    });

    const weeklyTargetCompleted = await SalesJourney.countDocuments({
      salesMember: req.user._id,
      meetClosed: true,
      meetClosedAt: { $gte: currentWeekStart, $lte: currentWeekEnd },
    });

    // Visits trend: visits per month for this user
    const visitsTrendAgg = await SalesJourney.aggregate([
      { $match: { salesMember: req.user._id, attendanceMarked: true } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          visits: { $sum: 1 },
        },
      },
      { $sort: { "_id": 1 } },
      { $project: { name: "$_id", visits: 1, _id: 0 } },
    ]);

    // Journey status distribution: active vs completed
    const activeJourneys = await SalesJourney.countDocuments({
      salesMember: req.user._id,
      meetClosed: false,
    });

    const completedJourneys = await SalesJourney.countDocuments({
      salesMember: req.user._id,
      meetClosed: true,
    });

    const journeyStatusPie = [
      { name: "Active Journeys", value: activeJourneys },
      { name: "Completed Journeys", value: completedJourneys },
    ];

    // Calculate revenue: sum of budgets for closed meets
    const revenueAgg = await SalesJourney.aggregate([
      {
        $match: {
          salesMember: req.user._id,
          meetClosed: true,
          budget: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$budget" },
        },
      },
    ]);
    const myRevenue = revenueAgg[0]?.total || 0;

    res.json({
      totalClients,
      myClients,
      totalVisits,
      pie: pieAgg,
      visitsTrend: visitsTrendAgg,
      journeyStatusPie,
      activeJourneys,
      completedJourneys,
      myRevenue,
      monthlyTargetCompleted,
      weeklyTargetCompleted,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/sales-journey/:id/call
 * Body: { type, comment, nextCallAt, meetingStatus, meetingDetails }
 */
router.post("/:id/call", protect, salesOnly, async (req, res) => {
  try {
    const journey = await SalesJourney.findOne({ _id: req.params.id, salesMember: req.user._id });
    if (!journey) return res.status(404).json({ message: "Journey not found" });

    const { type, comment, nextCallAt, meetingStatus, meetingDetails } = req.body;
    const entry = {
      type,
      comment,
      nextCallAt: nextCallAt ? new Date(nextCallAt) : undefined,
      meetingStatus: meetingStatus || undefined,
      meetingDetails: meetingDetails || undefined,
      createdBy: req.user._id,
    };
    journey.callLogs = journey.callLogs || [];
    journey.callLogs.unshift(entry); // most recent first
    await journey.save();
    return res.json({ message: "Call log saved", journey });
  } catch (err) {
    console.error("call log save error", err);
    res.status(500).json({ message: "Server error saving call log" });
  }
});

/**
 * PATCH /api/sales-journey/:id/call/:callId
 * Body: fields to update (comment, nextCallAt, meetingStatus, meetingDetails)
 */
router.patch("/:id/call/:callId", protect, salesOnly, async (req, res) => {
  try {
    const journey = await SalesJourney.findOne({ _id: req.params.id, salesMember: req.user._id });
    if (!journey) return res.status(404).json({ message: "Journey not found" });

    const log = journey.callLogs.id(req.params.callId);
    if (!log) return res.status(404).json({ message: "Call log not found" });

    const allowed = ["comment", "nextCallAt", "meetingStatus", "meetingDetails"];
    allowed.forEach((k) => {
      if (req.body[k] !== undefined) {
        log[k] = k === "nextCallAt" ? (req.body[k] ? new Date(req.body[k]) : undefined) : req.body[k];
      }
    });

    await journey.save();
    return res.json({ message: "Call log updated", journey });
  } catch (err) {
    console.error("call log update error", err);
    res.status(500).json({ message: "Server error updating call log" });
  }
});

/**
 * GET /api/sales-journey/:id/calls
 * Return call logs for a journey
 */
router.get("/:id/calls", protect, salesOnly, async (req, res) => {
  try {
    const journey = await SalesJourney.findOne({ _id: req.params.id, salesMember: req.user._id }).select("callLogs");
    if (!journey) return res.status(404).json({ message: "Journey not found" });
    return res.json({ callLogs: journey.callLogs || [] });
  } catch (err) {
    console.error("get calls error", err);
    res.status(500).json({ message: "Server error fetching call logs" });
  }
});

/**
 * DELETE /api/sales-journey/:id/call/:callId
 */
router.delete("/:id/call/:callId", protect, salesOnly, async (req, res) => {
  try {
    const journey = await SalesJourney.findOne({
      _id: req.params.id,
      salesMember: req.user._id,
    });

    if (!journey) return res.status(404).json({ message: "Journey not found" });

    const log = journey.callLogs.id(req.params.callId);
    if (!log) return res.status(404).json({ message: "Call log not found" });

    // remove the subdocument
    log.deleteOne();

    await journey.save();
    return res.json({ message: "Call log deleted", journey });
  } catch (err) {
    console.error("call log delete error", err);
    res.status(500).json({ message: "Server error deleting call log" });
  }
});


/**
 * DELETE /api/sales-journey/:id
 * Delete a sales journey owned by the requesting sales member.
 */
router.delete("/:id", protect, salesOnly, async (req, res) => {
  try {
    const journey = await SalesJourney.findOne({ _id: req.params.id, salesMember: req.user._id });
    if (!journey) return res.status(404).json({ message: "Journey not found or you don't have permission to delete it" });

    // If a quote file was generated and stored locally, try to remove it
    if (journey.quoteFileUrl) {
      try {
        // quoteFileUrl is stored like `/uploads/quotes/filename.pdf`
        const relPath = journey.quoteFileUrl.replace(/^\//, "");
        const fullPath = path.join(__dirname, "..", relPath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      } catch (e) {
        console.warn("Failed to remove quote file for deleted journey:", e.message);
      }
    }

    await journey.deleteOne();

    return res.json({ message: "Journey deleted successfully" });
  } catch (err) {
    console.error("Error deleting journey", err);
    return res.status(500).json({ message: "Server error deleting journey" });
  }
});

/**
 * GET /api/sales-journey/:id
 * Return a single journey owned by the logged-in sales member
 */
router.get("/:id", protect, salesOnly, async (req, res) => {
  try {
    const journey = await SalesJourney.findOne({ _id: req.params.id, salesMember: req.user._id });
    if (!journey) return res.status(404).json({ message: "Journey not found" });
    return res.json({ journey });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
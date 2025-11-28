// controllers/adminController.js
const User = require("../models/User");
const SalesJourney = require("../models/SalesJourney");
const mongoose = require("mongoose");

/**
 * GET /api/admin/members
 * List all sales members (with active/inactive flags)
 */
// In your AdminController.js controllers/adminController.js
exports.getAllMembers = async (req, res) => {
  try {
    const { managerId } = req.query;
    const query = { role: "sales" };
    if (managerId) query.manager = managerId;

    const members = await User.find(query)
      .select("-passwordHash -otp -otpExpires")
      .lean();

    // Get performance metrics for each member
    const membersWithStats = await Promise.all(
      members.map(async (member) => {
        const stats = await SalesJourney.aggregate([
          { $match: { salesMember: member._id } },
          {
            $group: {
              _id: null,
              companiesVisited: { $addToSet: "$companyName" },
              totalVisits: { $sum: { $cond: ["$attendanceMarked", 1, 0] } }
            }
          }
        ]);

        const memberStats = stats[0] || { companiesVisited: [], totalVisits: 0 };
        
        return {
          ...member,
          companiesVisited: memberStats.companiesVisited?.length || 0,
          totalVisits: memberStats.totalVisits || 0
        };
      })
    );

    res.json({ members: membersWithStats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/admin/members/active
 * Members who have at least one SalesJourney with attendanceMarked true or created a journey
 */
exports.getActiveMembers = async (req, res) => {
  try {
    const { managerId } = req.query;
    // Sales members who have at least one journey (or marked attendance)
    const activeIds = await SalesJourney.distinct("salesMember", {});
    const base = { _id: { $in: activeIds } };
    if (managerId) base.manager = managerId;
    const members = await User.find(base).select("-passwordHash");
    res.json({ members });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/admin/members/inactive
 * Members without any journeys
 */
exports.getInactiveMembers = async (req, res) => {
  try {
    const { managerId } = req.query;
    const activeIds = await SalesJourney.distinct("salesMember", {});
    const q = { role: "sales", _id: { $nin: activeIds } };
    if (managerId) q.manager = managerId;
    const members = await User.find(q).select("-passwordHash");
    res.json({ members });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/admin/live-location/:salesId
 * Get last known location for the sales member
 */
// GET /api/admin/managers
exports.getManagers = async (req, res) => {
  try {
    const managers = await User.find({ role: "manager" })
      .select("-passwordHash -otp -otpExpires")
      .lean();
    res.json({ managers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getLiveLocation = async (req, res) => {
  try {
    const { salesId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(salesId)) return res.status(400).json({ message: "Invalid id" });

    const user = await User.findById(salesId).select("name phone lastLocation");
    if (!user) return res.status(404).json({ message: "Sales member not found" });

    res.json({ lastLocation: user.lastLocation || null, name: user.name, phone: user.phone });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * POST /api/users/me/location
 * Sales member updates their live location: { lat, lng }
 */
exports.updateMyLocation = async (req, res) => {
  try {
    const userId = req.user._id;
    const { lat, lng } = req.body;
    if (typeof lat !== "number" || typeof lng !== "number") {
      return res.status(400).json({ message: "lat and lng required as numbers" });
    }

    const lastLocation = { type: "Point", coordinates: [lng, lat], updatedAt: new Date() };
    await User.findByIdAndUpdate(userId, { lastLocation }, { new: true });
    res.json({ message: "Location updated", lastLocation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/admin/reports/:salesId?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Per-member report:
 * - number of clients visited
 * - weekly clients breakdown (group by ISOWeek)
 * - list of clients: name, phone, feedback, requirements, quoteFileUrl
 */
exports.getMemberReport = async (req, res) => {
  try {
    const { salesId } = req.params;
    const { from, to } = req.query;
    const member = await User.findById(salesId);

    if (!mongoose.Types.ObjectId.isValid(salesId)) 
      return res.status(400).json({ message: "Invalid id" });

    const match = { salesMember: new mongoose.Types.ObjectId(salesId) };
    if (from || to) {
      match.createdAt = {};
      if (from) match.createdAt.$gte = new Date(from);
      if (to) {
        // include to date full day
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        match.createdAt.$lte = toDate;
      }
    }

    // clients visited (attendanceMarked true)
    const clientsVisited = await SalesJourney.find({ ...match, attendanceMarked: true })
      .select("companyName clientName clientEmail clientPhone budget location feedback requirementOption quoteSentAt attendanceMarked attendanceLocation attendanceMarkedAt requirements createdAt")
      .sort({ createdAt: -1 });

    const totalVisited = clientsVisited.length;

    // weekly clients (group by ISO week number and year)
    const weeklyPipeline = [
      { $match: match },
      { $project: { clientName: 1, clientEmail:1, clientPhone:1, budget:1, feedback:1, requirementOption:1, quoteSentAt:1, attendanceMarked:1, attendanceLocation:1, attendanceMarkedAt:1, requirements:1, createdAt:1,
          year: { $isoWeekYear: "$createdAt" }, week: { $isoWeek: "$createdAt" } } },
      { $group: { _id: { year: "$year", week: "$week" }, count: { $sum: 1 }, clients: { $push: { clientName:"$clientName", email:"$clientEmail", phone:"$clientPhone", budget:"$budget", feedback:"$feedback", requirementOption:"$requirementOption", quote:"$quoteSentAt", attendanceMarked:"$attendanceMarked", attendanceLocation:"$attendanceLocation", attendanceMarkedAt:"$attendanceMarkedAt", requirements:"$requirements", createdAt:"$createdAt" } } } },
      { $sort: { "_id.year": -1, "_id.week": -1 } }
    ];
    const weekly = await SalesJourney.aggregate(weeklyPipeline);

    res.json({memberName: member ? member.name : "Sales Member", totalVisited, clientsVisited, weekly });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/admin/stats
 * Home stats: pie data (active vs inactive), counts for cards
 */
// controllers/adminController.js
exports.getStats = async (req, res) => {
  try {
    const { managerId } = req.query;
    const memberFilter = { role: "sales" };
    if (managerId) memberFilter.manager = managerId;

    // Total sales members
    const totalSalesMembers = await User.countDocuments(memberFilter);

    // Get all sales members
    const allMembers = await User.find(memberFilter).select("name");

    // Get active sales member IDs
    const activeIds = await SalesJourney.distinct("salesMember");
    const activeCount = activeIds.length;

    // Get names of active and inactive members
    const activeMembers = allMembers.filter(m => activeIds.includes(m._id.toString()));
    const inactiveMembers = allMembers.filter(m => !activeIds.includes(m._id.toString()));
    const inactiveCount = inactiveMembers.length;

    // Total journeys and visits
    const salesIdFilter = managerId ? { salesMember: { $in: allMembers.map(m => m._id) } } : {};
    const totalJourneys = await SalesJourney.countDocuments(salesIdFilter);
    const totalVisits = await SalesJourney.countDocuments({ ...salesIdFilter, attendanceMarked: true });

    // Company-wise aggregation
    const companyMatch = managerId ? { salesMember: { $in: allMembers.map(m => m._id) } } : {};
    const companyData = await SalesJourney.aggregate([
      { $match: companyMatch },
      {
        $group: {
          _id: "$companyName",
          visits: { $sum: { $cond: ["$attendanceMarked", 1, 0] } },
          uniqueSales: { $addToSet: "$salesMember" }
        }
      },
      {
        $project: {
          company: "$_id",
          visits: 1,
          totalMembers: { $size: "$uniqueSales" },
          _id: 0
        }
      }
    ]);

    // Count active members per company
    const activeMembersPerCompany = await SalesJourney.aggregate([
      { $match: { attendanceMarked: true, ...salesIdFilter } },
      { $group: { _id: { company: "$companyName", member: "$salesMember" } } },
      { $group: { _id: "$_id.company", activeCount: { $sum: 1 } } }
    ]);

    const activeMap = Object.fromEntries(
      activeMembersPerCompany.map(c => [c._id, c.activeCount])
    );

    const enrichedCompanyData = companyData.map(c => ({
      ...c,
      activeMembers: activeMap[c.company] || 0
    }));

    // Aggregate visits per member
    const visitsAgg = await SalesJourney.aggregate([
      { $match: { attendanceMarked: true, ...salesIdFilter } },
      { $group: { _id: "$salesMember", companiesVisited: { $addToSet: "$companyName" } } },
      { $project: { _id: 0, memberId: "$_id", totalCompanies: { $size: "$companiesVisited" } } }
    ]);
    const visitsMap = Object.fromEntries(visitsAgg.map(v => [v.memberId.toString(), v.totalCompanies]));

    // Merge with all members to show everyone
    const memberVisits = allMembers.map(m => ({
      name: m.name,
      totalCompanies: visitsMap[m._id.toString()] || 0
    }));

    res.json({
      pie: [
        { name: "Active", value: activeCount, members: activeMembers.map(m => m.name) },
        { name: "Inactive", value: inactiveCount, members: inactiveMembers.map(m => m.name) },
      ],
      totals: { totalSalesMembers, activeCount, inactiveCount, totalJourneys, totalVisits },
      companyData: enrichedCompanyData,
      memberVisits // ✅ includes all members
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getCompanies = async (req, res) => {
  try {
    // Get distinct company locations
    const companies = await SalesJourney.distinct('companyName');
    
    // Get locations for each company
    const companiesWithLocations = await Promise.all(companies.map(async (companyName) => {
      const locations = await SalesJourney.distinct('location', { 
        companyName: companyName
      });
      return {
        companyName,
        locations
      };
    }));
    
    res.json({ companies: companiesWithLocations });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


/**
 * DELETE /api/admin/members/:salesId
 * Delete a sales member
 */
exports.deleteMember = async (req, res) => {
  try {
    const { salesId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(salesId)) {
      return res.status(400).json({ message: "Invalid sales member ID" });
    }

    // Find the user
    const user = await User.findById(salesId);
    if (!user) {
      return res.status(404).json({ message: "Sales member not found" });
    }

    // Prevent deletion of admins
    if (user.role !== "sales") {
      return res.status(403).json({ message: "Cannot delete admin users" });
    }

    // Delete the user
    await User.findByIdAndDelete(salesId);

    // Optional: delete related SalesJourney records
    await SalesJourney.deleteMany({ salesMember: salesId });

    res.json({ message: `Sales member ${user.name} deleted successfully` });
  } catch (err) {
    console.error("Error deleting sales member:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/companies
exports.getCompaniesWithClients = async (req, res) => {
  try {
    // Group by companyName, collect locations, requirements, and full journey details
    // Each company will include a `journeys` array with full journey info (including salesMember name & id)
    const companies = await SalesJourney.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "salesMember",
          foreignField: "_id",
          as: "salesMemberInfo"
        }
      },
      {
        $unwind: {
          path: "$salesMemberInfo",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $group: {
          _id: { $ifNull: ["$companyName", "Unknown Company"] },
          location: { $first: { $ifNull: ["$location", "Unknown Location"] } },
          requirements: { $addToSet: "$requirementOption" },
          journeys: {
            $push: {
              _id: "$_id",
              companyName: "$companyName",
              clientName: "$clientName",
              clientEmail: "$clientEmail",
              clientPhone: "$clientPhone",
              feedback: "$feedback",
              requirements: "$requirements",
              products: "$products",
              quoteFileUrl: "$quoteFileUrl",
              quoteSentAt: "$quoteSentAt",
              attendanceMarked: "$attendanceMarked",
              attendanceLocation: "$attendanceLocation",
              attendanceMarkedAt: "$attendanceMarkedAt",
              createdAt: "$createdAt",
              status: "$status",
              budget: "$budget",
              requirementOption: "$requirementOption",
              requirementPrice: "$requirementPrice",
              salesMember: "$salesMemberInfo.name",
              salesMemberId: "$salesMember"
            }
          }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.json({ companies });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/admin/reports
 * Returns companies, salesMembers, performanceData, statusDistribution for dashboard
 */
exports.getDashboardReports = async (req, res) => {
  try {
    // Companies with details
    const companiesAgg = await SalesJourney.aggregate([
      {
        $group: {
          _id: "$companyName",
          industry: { $first: "$requirementOption" },
          priority: { $first: "$priority" },
          budget: { $first: "$budget" },
          status: { $first: "$status" },
          salesMember: { $first: "$salesMember" },
          requirements: { $first: "$requirements" },
          lastContact: { $max: "$updatedAt" },
          location: { $first: "$location" }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "salesMember",
          foreignField: "_id",
          as: "salesMemberInfo"
        }
      },
      {
        $unwind: {
          path: "$salesMemberInfo",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          companyName: "$_id",
          industry: 1,
          priority: { $ifNull: ["$priority", "Medium"] },
          budget: 1,
          status: { $ifNull: ["$status", "Negotiation"] },
          salesMember: "$salesMemberInfo.name",
          requirements: 1,
          lastContact: 1,
          location: 1,
          _id: 0
        }
      }
    ]);

    // Sales members with stats (add dummy performanceScore, conversionRate, totalRevenue for demo)
    const salesMembers = await User.find({ role: "sales" })
      .select("name email phone")
      .lean();

    const salesMembersWithStats = await Promise.all(
      salesMembers.map(async (member) => {
        const journeys = await SalesJourney.find({ salesMember: member._id });
        const totalCompanies = new Set(journeys.map(j => j.companyName)).size;
        const totalVisits = journeys.filter(j => j.attendanceMarked).length;
        // Dummy values for demo
        return {
          ...member,
          performanceScore: Math.floor(Math.random() * 100),
          totalCompanies,
          totalVisits,
          conversionRate: `${Math.floor(Math.random() * 50) + 30}%`,
          totalRevenue: `₹${(Math.random() * 10 + 1).toFixed(2)}L`
        };
      })
    );

    // Monthly performance data (visits, conversions, revenue)
    const performanceData = await SalesJourney.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          visits: { $sum: { $cond: ["$attendanceMarked", 1, 0] } },
          conversions: { $sum: { $cond: ["$quoteSentAt", 1, 0] } },
          revenue: { $sum: { $ifNull: ["$requirementPrice", 0] } }
        }
      },
      { $sort: { "_id": 1 } },
      {
        $project: {
          month: "$_id",
          visits: 1,
          conversions: 1,
          revenue: 1,
          _id: 0
        }
      }
    ]);

    // Status distribution (deal status)
    const statusAgg = await SalesJourney.aggregate([
      {
        $group: {
          _id: "$status",
          value: { $sum: 1 }
        }
      },
      {
        $project: {
          name: "$_id",
          value: 1,
          _id: 0
        }
      }
    ]);

    // Visits data for calendar (attendance marked journeys)
    const visitsAgg = await SalesJourney.aggregate([
      { $match: { attendanceMarked: true, attendanceMarkedAt: { $exists: true, $ne: null } } },
      {
        $lookup: {
          from: "users",
          localField: "salesMember",
          foreignField: "_id",
          as: "salesMemberInfo"
        }
      },
      {
        $unwind: {
          path: "$salesMemberInfo",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          id: "$_id",
          date: "$attendanceMarkedAt",
          companyName: 1,
          salesMember: "$salesMemberInfo.name",
          status: 1,
          notes: "$requirements",
          priority: 1,
          budget: 1,
          time: { $dateToString: { format: "%H:%M", date: "$attendanceMarkedAt" } },
          _id: 0
        }
      },
      { $sort: { date: -1 } }
    ]);

    res.json({
      companies: companiesAgg,
      salesMembers: salesMembersWithStats,
      performanceData,
      statusDistribution: statusAgg,
      visits: visitsAgg
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET /api/admin/journeys-by-member
 * Returns all sales journeys grouped by sales member (with member name)
 */
exports.getJourneysByMember = async (req, res) => {
  try {
    const agg = await SalesJourney.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "salesMember",
          foreignField: "_id",
          as: "salesMemberInfo"
        }
      },
      {
        $unwind: {
          path: "$salesMemberInfo",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          salesMember: 1,
          salesMemberName: "$salesMemberInfo.name",
          companyName: 1,
          clientName: 1,
          clientEmail: 1,
          clientPhone: 1,
          products: 1,
          requirements: 1,
          feedback: 1,
          createdAt: 1,
          status: 1,
          attendanceMarked: 1
        }
      },
      { $sort: { salesMemberName: 1, createdAt: -1 } },
      {
        $group: {
          _id: "$salesMember",
          salesMemberName: { $first: "$salesMemberName" },
          journeys: {
            $push: {
              companyName: "$companyName",
              clientName: "$clientName",
              clientEmail: "$clientEmail",
              clientPhone: "$clientPhone",
              products: "$products",
              requirements: "$requirements",
              feedback: "$feedback",
              createdAt: "$createdAt",
              status: "$status",
              attendanceMarked: "$attendanceMarked"
            }
          }
        }
      },
      { $sort: { salesMemberName: 1 } }
    ]);

    res.json({ members: agg });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
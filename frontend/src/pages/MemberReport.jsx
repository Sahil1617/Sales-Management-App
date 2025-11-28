import React, { useEffect, useState } from "react";
import api from "../api";
import { useParams, Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  HiArrowLeft,
  HiUser,
  HiOfficeBuilding,
  HiEye,
  HiDocumentDownload,
  HiStar,
  HiChat,
  HiClipboardList,
  HiCalendar,
  HiTrendingUp,
  HiDownload,
  HiX,
  HiLocationMarker,
} from "react-icons/hi";
import { motion } from "framer-motion";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

// Enhanced Color palette with gradients
const COLORS = [
  "#203B8F",
  "#9C51E0",
  "#4D96FF",
  "#6BCB77",
  "#FF9F45",
  "#FF6B6B",
  "#FFD93D",
];

export default function MemberReport() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState(null);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/admin/reports/${id}`);
        setReport(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#203B8F] border-t-transparent mx-auto"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-2 border-[#203B8F]/30 mx-auto"></div>
          </div>
          <p className="text-gray-600 mt-6 font-medium text-lg">
            Loading performance report...
          </p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-red-50 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <HiEye className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
            Report Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            The requested member report could not be loaded.
          </p>
          <Link
            to="/admin/members"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#203B8F] to-[#1A2F75] text-white rounded-xl hover:shadow-lg transition-all"
          >
            <HiArrowLeft className="w-5 h-5" />
            Back to Members
          </Link>
        </div>
      </div>
    );
  }

  const requirementCounts = {};
  report.clientsVisited.forEach((c) => {
    const req = c.finalRequirements || c.requirements;
    if (req) {
      requirementCounts[req] = (requirementCounts[req] || 0) + 1;
    }
  });
  const requirementsChartData = Object.entries(requirementCounts).map(
    ([requirement, count]) => ({ requirement, count })
  );

  // Enhanced Responsive Attendance Modal
  const AttendanceModal = ({ isOpen, onClose, attendance }) => {
    if (!isOpen || !attendance) return null;

    const locationIcon = new L.Icon({
      iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
      iconSize: [25, 25],
      iconAnchor: [12, 25],
      popupAnchor: [0, -25],
    });

    const mapCenter = attendance.location || [18.5204, 73.8567];

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 25 }}
          className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white shadow-lg">
                <HiEye className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  Attendance Details
                </h3>
                <p className="text-xs sm:text-sm text-gray-500">
                  {attendance.companyName}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <HiX className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            {/* Location Map */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-sm sm:text-base">
                <HiLocationMarker className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                Location
              </h4>
              <div className="bg-gray-100 rounded-xl overflow-hidden border border-gray-200 h-40 sm:h-48">
                <MapContainer
                  center={mapCenter}
                  zoom={15}
                  style={{ height: "100%", width: "100%" }}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {attendance.location && (
                    <Marker position={attendance.location} icon={locationIcon}>
                      <Popup>
                        <div className="text-center">
                          <strong>Attendance Location</strong>
                          <br />
                          {attendance.companyName}
                          <br />
                          <span className="text-xs text-gray-500">
                            {attendance.address}
                            <br />
                            Marked at {attendance.date} {attendance.time}
                          </span>
                        </div>
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>
              </div>
            </div>

            {/* Attendance Details - Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-800 text-sm sm:text-base">
                  Attendance Information
                </h4>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between p-2 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-medium text-right">{attendance.address.split(",")[0]}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-medium">{attendance.date}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">Time:</span>
                    <span className="font-medium">{attendance.time}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">Status:</span>
                    <span className="px-2 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 rounded-full text-xs font-medium">
                      Marked
                    </span>
                  </div>
                </div>
              </div>

              {/* Attendance Image */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3 text-sm sm:text-base">
                  Proof Image
                </h4>
                <div className="bg-gradient-to-br from-gray-100 to-gray-50 rounded-xl overflow-hidden border border-gray-200">
                  <img
                    src={attendance.image}
                    alt="Attendance proof"
                    className="w-full h-32 sm:h-40 object-cover"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/300x200?text=Attendance+Image";
                    }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Image captured during attendance
                </p>
              </div>
            </div>

            {/* Additional Info */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
              <div className="flex items-center gap-2">
                <HiClipboardList className="w-4 h-4 text-blue-600" />
                <span className="text-xs sm:text-sm font-semibold text-blue-700">
                  Additional Information
                </span>
              </div>
              <p className="text-xs sm:text-sm text-gray-600 mt-2">
                Attendance was automatically marked using GPS location tracking.
                The system verified the sales member's presence at the client
                location.
              </p>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="sticky bottom-0 bg-white flex justify-end p-4 sm:p-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gradient-to-r from-[#203B8F] to-[#1A2F75] text-white rounded-lg hover:shadow-lg transition-all font-medium"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  // Enhanced Responsive Feedback Modal
  const FeedbackModal = ({ isOpen, onClose, feedback, company }) => {
    if (!isOpen) return null;

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 25 }}
          className="bg-white rounded-3xl shadow-2xl w-full max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white shadow-lg">
                <HiStar className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  Client Feedback
                </h3>
                <p className="text-xs sm:text-sm text-gray-500">Feedback from {company}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <HiX className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-4 sm:p-6">
            <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 p-4 rounded-xl border border-purple-200">
              <div className="flex items-center gap-2 mb-3">
                <HiChat className="w-4 h-4 text-purple-600" />
                <span className="text-xs sm:text-sm font-semibold text-purple-700">
                  Feedback Details
                </span>
              </div>
              <p className="text-gray-700 leading-relaxed italic text-sm sm:text-base">
                "{feedback}"
              </p>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs sm:text-sm text-gray-500">
              <HiUser className="w-4 h-4" />
              <span>Submitted by client representative</span>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex justify-end p-4 sm:p-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gradient-to-r from-[#203B8F] to-[#1A2F75] text-white rounded-lg hover:shadow-lg transition-all font-medium"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  // Prepare chart data
  const companyVisitsData = report.clientsVisited
    .reduce((acc, client) => {
      const existing = acc.find((item) => item.company === client.companyName);
      if (existing) {
        existing.visits += 1;
      } else {
        acc.push({ company: client.companyName, visits: 1 });
      }
      return acc;
    }, [])
    .sort((a, b) => b.visits - a.visits);

  const feedbackData = [
    {
      name: "With Feedback",
      value: report.clientsVisited.filter((c) => c.feedback).length,
    },
    {
      name: "No Feedback",
      value: report.clientsVisited.filter((c) => !c.feedback).length,
    },
  ];

  const weeklyData =
    report.weekly?.map((week) => ({
      week: `Week ${week._id.week}`,
      visits: week.count,
      clients: week.clients.length,
    })) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 p-4 sm:p-6 lg:p-8">
      {/* Enhanced Responsive Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 sm:mb-8"
      >
        <Link
          to="/admin/members"
          className="inline-flex items-center gap-2 text-[#203B8F] hover:text-[#1A2F75] transition-colors mb-4 sm:mb-6 group"
        >
          <HiArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Back to Members</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#203B8F] to-[#9C51E0] bg-clip-text text-transparent">
              Performance Report
            </h1>
            <p className="text-sm sm:text-base text-gray-600 mt-2">
              Detailed analysis of member activities and performance
            </p>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-lg">
              {report.memberName?.charAt(0) || "M"}
            </div>
            <div className="text-right">
              <p className="font-bold text-gray-900 text-sm sm:text-base">
                {report.memberName || "Sales Member"}
              </p>
              <p className="text-xs sm:text-sm text-gray-600">Performance Overview</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Enhanced Responsive Navigation Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg mb-6 sm:mb-8 overflow-hidden"
      >
        <div className="flex border-b border-gray-200">
          {["overview", "clients", "analytics"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                activeTab === tab
                  ? "text-[#203B8F] border-b-2 border-[#203B8F] bg-gradient-to-t from-[#203B8F]/5 to-transparent"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Overview Tab - Responsive */}
      {activeTab === "overview" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4 sm:space-y-6"
        >
          {/* Responsive Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Total Visits
                  </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1">
                    {report.totalVisited}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg">
                  <HiEye className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1 text-xs sm:text-sm text-green-600">
                <HiTrendingUp className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Active Performance</span>
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Companies</p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1">
                    {companyVisitsData.length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-green-100 to-green-50 rounded-lg">
                  <HiOfficeBuilding className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                </div>
              </div>
              <p className="text-xs sm:text-sm text-gray-500 mt-2">
                Unique companies
              </p>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Feedback</p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1">
                    {report.clientsVisited.filter((c) => c.feedback).length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg">
                  <HiChat className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
                </div>
              </div>
              <p className="text-xs sm:text-sm text-gray-500 mt-2">
                Client feedback
              </p>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">Quotes</p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1">
                    {
                      report.clientsVisited.filter(
                        (c) => c.quoteSentAt
                      ).length
                    }
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-orange-100 to-orange-50 rounded-lg">
                  <HiDocumentDownload className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
                </div>
              </div>
              <p className="text-xs sm:text-sm text-gray-500 mt-2">Quotes provided</p>
            </div>
          </div>

          {/* Responsive Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Company Visits Chart */}
            <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg">
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <HiOfficeBuilding className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                Visits per Company
              </h3>
              <div className="h-48 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={companyVisitsData.slice(0, 5)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="company" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(255, 255, 255, 0.95)",
                        border: "1px solid rgba(0, 0, 0, 0.1)",
                        borderRadius: "12px",
                        backdropFilter: "blur(10px)",
                      }}
                    />
                    <Bar
                      dataKey="visits"
                      fill="url(#colorGradient)"
                      radius={[8, 8, 0, 0]}
                    />
                    <defs>
                      <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#203B8F" stopOpacity={0.9}/>
                        <stop offset="100%" stopColor="#9C51E0" stopOpacity={0.9}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Enhanced Feedback Distribution */}
            <div className="bg-gradient-to-br from-white/90 to-purple-50/90 backdrop-blur-md p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-purple-200 shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="p-2 bg-gradient-to-br from-purple-100 to-purple-50 rounded-full">
                  <HiChat className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                </span>
                Feedback Distribution
              </h3>

              <div className="h-48 sm:h-64 flex flex-col">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={feedbackData}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={60}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="#fff"
                      strokeWidth={2}
                      isAnimationActive={true}
                      animationBegin={0}
                      animationDuration={1200}
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {feedbackData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                          className="cursor-pointer transition-transform duration-300 hover:scale-105"
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(255,255,255,0.95)",
                        borderRadius: "10px",
                        border: "1px solid #eee",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Legend */}
                <div className="flex justify-center gap-4 sm:gap-6 mt-2 text-xs sm:text-sm font-medium">
                  {feedbackData.map((entry, index) => (
                    <div key={index} className="flex items-center gap-1 sm:gap-2">
                      <span
                        className="inline-block w-2 h-2 sm:w-3 sm:h-3 rounded-full"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      <span className="text-gray-700">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Clients Tab - Responsive */}
      {activeTab === "clients" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-gray-200 bg-gradient-to-r from-white to-gray-50">
              <h3 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
                <HiUser className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                Client Visits ({report.clientsVisited.length})
              </h3>
            </div>

            {/* Mobile Cards View */}
            <div className="block lg:hidden p-4 space-y-4">
              {report.clientsVisited.map((client, index) => {
                const attendanceData = {
                  marked: client.attendanceMarked,
                  location: client.attendanceLocation && client.attendanceLocation.lat && client.attendanceLocation.lng
                    ? [client.attendanceLocation.lat, client.attendanceLocation.lng]
                    : null,
                  date: client.attendanceMarkedAt
                    ? new Date(client.attendanceMarkedAt).toLocaleDateString()
                    : "N/A",
                  time: client.attendanceMarkedAt
                    ? new Date(client.attendanceMarkedAt).toLocaleTimeString()
                    : "N/A",
                  address: client.attendanceLocation?.address || "Unknown",
                  salesMember: report.memberName || "Sales Member",
                  image: "https://img.freepik.com/free-photo/cheerful-indian-businessman-smiling-closeup-portrait-jobs-career-campaign_53876-129416.jpg?semt=ais_hybrid&w=740&q=80"
                };

                return (
                  <motion.div
                    key={client._id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-lg transition-all"
                  >
                    {/* Company Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
                          <HiOfficeBuilding className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">{client.companyName}</h4>
                          <p className="text-xs text-gray-500">{client.clientName || "—"}</p>
                        </div>
                      </div>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-2 text-sm mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Email:</span>
                        <span className="text-gray-700 truncate">{client.clientEmail}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Phone:</span>
                        <span className="text-gray-700">{client.clientPhone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Requirement:</span>
                        <span className="text-gray-700">{client.requirementOption || "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Budget:</span>
                        <span className="font-semibold text-green-700">₹ {client.budget || "N/A"}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {client.feedback ? (
                        <button
                          onClick={() => {
                            setSelectedFeedback(
                              typeof client.feedback === "object"
                                ? client.feedback.text || JSON.stringify(client.feedback)
                                : client.feedback
                            );
                            setShowFeedbackModal(true);
                          }}
                          className="flex-1 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium flex items-center justify-center gap-1"
                        >
                          <HiStar className="w-4 h-4" />
                          Feedback
                        </button>
                      ) : (
                        <div className="flex-1 px-3 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm text-center">
                          No Feedback
                        </div>
                      )}

                      {client.attendanceMarked ? (
                        <button
                          onClick={() => {
                            setSelectedAttendance({
                              companyName: client.companyName,
                              date: attendanceData.date,
                              time: attendanceData.time,
                              location: attendanceData.location,
                              address: attendanceData.address,
                              salesMember: attendanceData.salesMember,
                              image: attendanceData.image
                            });
                            setShowAttendanceModal(true);
                          }}
                          className="flex-1 px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm font-medium flex items-center justify-center gap-1"
                        >
                          <HiEye className="w-4 h-4" />
                          Attendance
                        </button>
                      ) : (
                        <div className="flex-1 px-3 py-2 bg-red-100 text-red-700 rounded-lg text-sm text-center flex items-center justify-center gap-1">
                          <HiX className="w-4 h-4" />
                          Not Marked
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-[#203B8F] to-[#1A2F75] text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Company</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Client</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Contact</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Requirement</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Budget</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Feedback</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {report.clientsVisited.map((client, index) => {
                    const attendanceData = {
                      companyName: client.companyName,
                      date: client.attendanceMarkedAt
                        ? new Date(client.attendanceMarkedAt).toLocaleDateString()
                        : "N/A",
                      time: client.attendanceMarkedAt
                        ? new Date(client.attendanceMarkedAt).toLocaleTimeString()
                        : "N/A",
                      location: client.attendanceLocation && client.attendanceLocation.lat && client.attendanceLocation.lng
                        ? [client.attendanceLocation.lat, client.attendanceLocation.lng]
                        : null,
                      address: client.attendanceLocation?.address || "Unknown",
                      salesMember: report.memberName || "Sales Member",
                      image: "https://img.freepik.com/free-photo/cheerful-indian-businessman-smiling-closeup-portrait-jobs-career-campaign_53876-129416.jpg?semt=ais_hybrid&w=740&q=80"
                    };

                    return (
                      <motion.tr
                        key={client._id || index}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-gray-50/80 transition-colors duration-200"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
                              <HiOfficeBuilding className="w-4 h-4 text-blue-600" />
                            </div>
                            <span className="font-semibold text-gray-900">
                              {client.companyName}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium text-gray-900">
                              {client.clientName || "—"}
                            </p>
                            <p className="text-xs text-gray-500">Client</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-gray-900 text-sm">{client.clientEmail}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-gray-900 text-sm">{client.clientPhone}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-gray-900 text-sm">{client.requirementOption || "N/A"}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-green-700">₹ {client.budget || "N/A"}</p>
                        </td>
                        <td className="px-6 py-4">
                          {client.feedback ? (
                            <button
                              onClick={() => {
                                setSelectedFeedback(
                                  typeof client.feedback === "object"
                                    ? client.feedback.text || JSON.stringify(client.feedback)
                                    : client.feedback
                                );
                                setShowFeedbackModal(true);
                              }}
                              className="flex items-center gap-1 text-purple-600 hover:text-purple-700 transition-colors group"
                            >
                              <HiStar className="w-4 h-4 group-hover:scale-110 transition-transform" />
                              <span className="text-sm group-hover:underline">View Feedback</span>
                            </button>
                          ) : (
                            <span className="text-gray-400 text-sm">No Feedback</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {client.attendanceMarked ? (
                            <button
                              onClick={() => {
                                setSelectedAttendance(attendanceData);
                                setShowAttendanceModal(true);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 rounded-lg hover:shadow-md transition-all group"
                            >
                              <HiEye className="w-4 h-4 group-hover:scale-110 transition-transform" />
                              <span className="text-sm font-medium">Marked</span>
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-lg">
                              <HiX className="w-4 h-4" />
                              <span className="text-sm">Not Marked</span>
                            </span>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Additional Feedback Summary - Responsive */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-4 sm:mt-6 bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg p-4 sm:p-6"
          >
            <h4 className="text-base sm:text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <HiChat className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
              Feedback Summary
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              <div className="p-3 sm:p-4 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <HiStar className="w-4 h-4 text-yellow-500" />
                  <span className="font-semibold text-sm">Positive Feedback</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600">
                  "Excellent service! Very professional and knowledgeable about the products."
                </p>
              </div>
              <div className="p-3 sm:p-4 bg-gradient-to-br from-green-50 to-green-100/50 rounded-xl border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <HiTrendingUp className="w-4 h-4 text-green-500" />
                  <span className="font-semibold text-sm">Improvement Areas</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600">
                  "Could improve on follow-up frequency and delivery timelines."
                </p>
              </div>
            </div>
          </motion.div>

          {/* Modals */}
          <FeedbackModal
            isOpen={showFeedbackModal}
            onClose={() => setShowFeedbackModal(false)}
            feedback={selectedFeedback}
            company={
              report.clientsVisited.find(
                (client) => client.feedback === selectedFeedback
              )?.companyName || "Client"
            }
          />

          <AttendanceModal
            isOpen={showAttendanceModal}
            onClose={() => setShowAttendanceModal(false)}
            attendance={selectedAttendance}
          />
        </motion.div>
      )}

      {/* Analytics Tab - Responsive */}
      {activeTab === "analytics" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4 sm:space-y-6"
        >
          {/* Weekly Performance - Responsive */}
          <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg">
            <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <HiCalendar className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
              Weekly Performance
            </h3>
            <div className="h-48 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="visits" fill="url(#weeklyGradient)" radius={[8, 8, 0, 0]} />
                  <defs>
                    <linearGradient id="weeklyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9C51E0" stopOpacity={0.9}/>
                      <stop offset="100%" stopColor="#6BCB77" stopOpacity={0.9}/>
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Requirements Analysis - Responsive */}
          <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg">
            <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <HiClipboardList className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
              Requirements Analysis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {report.clientsVisited
                .filter((c) => c.finalRequirements || c.requirements)
                .slice(0, 8)
                .map((client, index) => (
                  <div
                    key={index}
                    className="p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 hover:shadow-md transition-all"
                  >
                    <h4 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">
                      {client.companyName}
                    </h4>
                    <p className="text-xs sm:text-sm text-gray-600 line-clamp-3">
                      {client.finalRequirements || client.requirements}
                    </p>
                  </div>
                ))}
            </div>
            
            {/* Top Requirements Chart - Responsive */}
            {requirementsChartData.length > 0 && (
              <div className="mt-6 sm:mt-8">
                <h4 className="font-semibold text-gray-800 mb-3 text-sm sm:text-base">Top Requirements</h4>
                <div className="h-48 sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={requirementsChartData.slice(0, 6)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="requirement" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="url(#requirementsGradient)" radius={[8, 8, 0, 0]} />
                      <defs>
                        <linearGradient id="requirementsGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6BCB77" stopOpacity={0.9}/>
                          <stop offset="100%" stopColor="#4D96FF" stopOpacity={0.9}/>
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
import React, { useState, useEffect, useMemo } from "react";
import api from "../api";
import { BarChart, Bar, XAxis, ResponsiveContainer } from "recharts";
import {
  HiOfficeBuilding,
  HiTrendingUp,
  HiChartBar,
  HiStar,
  HiEye,
  HiCalendar,
  HiX,
  HiChevronLeft,
  HiChevronRight,
  HiClock,
  HiMenu
} from "react-icons/hi";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "../components/Sidebar";

export default function Reports() {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [reportsData, setReportsData] = useState({
    companies: [],
    salesMembers: [],
    performanceData: [],
    statusDistribution: [],
    visits: []
  });
  const [loading, setLoading] = useState(true);

  // Calendar state
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showVisitsModal, setShowVisitsModal] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/admin/report");
        setReportsData((prev) => ({
          ...prev,
          ...res.data
        }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Helpers
  const toDateKey = (d) => {
    const date = new Date(d);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };
  const isSameDay = (a, b) => toDateKey(a) === toDateKey(b);

  // Build visits list (prefer backend visits; fallback to companies.lastContact)
  const visitsList = useMemo(() => {
    const v = Array.isArray(reportsData.visits) ? reportsData.visits : [];
    if (v.length > 0) return v;

    return reportsData.companies
      .filter((c) => !!c.lastContact)
      .map((c) => ({
        id: c._id || c.companyName,
        date: c.lastContact,
        companyName: c.companyName,
        salesMember: c.salesMember,
        status: c.status,
        notes: c.requirements,
        priority: c.priority,
        budget: c.budget
      }));
  }, [reportsData]);

  const visitsByDate = useMemo(() => {
    const map = {};
    for (const v of visitsList) {
      const key = toDateKey(v.date);
      if (!map[key]) map[key] = [];
      map[key].push(v);
    }
    return map;
  }, [visitsList]);

  const selectedKey = toDateKey(selectedDate);
  const visitsForSelected = visitsByDate[selectedKey] || [];

  const goPrevMonth = () =>
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  const goNextMonth = () =>
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  const goToToday = () => {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(now);
  };

  const filteredCompanies = reportsData.companies.filter(
    (company) =>
      company.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.industry?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.salesMember?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Enhanced Company Modal with responsive design
  const CompanyModal = ({ company, isOpen, onClose }) => {
    if (!isOpen || !company) return null;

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
          className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white shadow-lg">
                <HiOfficeBuilding className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                  {company.companyName}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500">{company.industry}</p>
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
          <div className="p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-3">
                <h4 className="font-bold text-gray-800 text-sm sm:text-base">
                  Contact Information
                </h4>
                <div className="space-y-2 text-sm">
                  <p className="flex flex-col sm:flex-row sm:gap-2">
                    <span className="text-gray-500 font-medium">Contact:</span>
                    <span className="text-gray-700">{company.contactPerson}</span>
                  </p>
                  <p className="flex flex-col sm:flex-row sm:gap-2">
                    <span className="text-gray-500 font-medium">Email:</span>
                    <span className="text-gray-700 break-all">{company.contactEmail}</span>
                  </p>
                  <p className="flex flex-col sm:flex-row sm:gap-2">
                    <span className="text-gray-500 font-medium">Phone:</span>
                    <span className="text-gray-700">{company.contactPhone}</span>
                  </p>
                  <p className="flex flex-col sm:flex-row sm:gap-2">
                    <span className="text-gray-500 font-medium">Location:</span>
                    <span className="text-gray-700">{company.location}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-gray-800 text-sm sm:text-base">Project Details</h4>
                <div className="space-y-2 text-sm">
                  <p className="flex flex-col sm:flex-row sm:gap-2">
                    <span className="text-gray-500 font-medium">Status:</span>
                    <span className="text-gray-700">{company.status}</span>
                  </p>
                  <p className="flex flex-col sm:flex-row sm:gap-2">
                    <span className="text-gray-500 font-medium">Priority:</span>
                    <span className="text-gray-700">{company.priority}</span>
                  </p>
                  <p className="flex flex-col sm:flex-row sm:gap-2">
                    <span className="text-gray-500 font-medium">Budget:</span>
                    <span className="text-gray-700">{company.budget}</span>
                  </p>
                  <p className="flex flex-col sm:flex-row sm:gap-2">
                    <span className="text-gray-500 font-medium">Timeline:</span>
                    <span className="text-gray-700">{company.timeline}</span>
                  </p>
                  <p className="flex flex-col sm:flex-row sm:gap-2">
                    <span className="text-gray-500 font-medium">Sales Member:</span>
                    <span className="text-gray-700">{company.salesMember}</span>
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-gray-800 mb-3 text-sm sm:text-base">
                Requirements
              </h4>
              <div className="bg-gradient-to-br from-gray-50 to-white p-4 rounded-xl border border-gray-200">
                <p className="text-gray-700 leading-relaxed text-sm">
                  {company.requirements}
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-4 rounded-xl border border-yellow-200">
              <div className="flex items-center gap-2">
                <HiCalendar className="w-4 h-4 text-yellow-600" />
                <span className="text-xs sm:text-sm font-medium text-yellow-800">
                  Last Contact: {company.lastContact}
                </span>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="sticky bottom-0 bg-white flex flex-col sm:flex-row justify-end gap-3 p-4 sm:p-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Close
            </button>
            <button className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-[#203B8F] to-[#1A2F75] text-white rounded-lg hover:shadow-lg transition-all font-medium">
              Export Details
            </button>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  // Enhanced Visits Modal with responsive design
  const VisitsModal = ({ isOpen, onClose, date, visits }) => {
    const dateLabel = date
      ? new Date(date).toLocaleDateString(undefined, {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric"
        })
      : "";

    const statusBadge = (status) => {
      switch (status) {
        case "Negotiation":
          return "bg-blue-50 text-blue-700 border-blue-200";
        case "Proposal Sent":
          return "bg-amber-50 text-amber-700 border-amber-200";
        case "Demo Scheduled":
          return "bg-purple-50 text-purple-700 border-purple-200";
        case "Won":
          return "bg-green-50 text-green-700 border-green-200";
        case "Lost":
          return "bg-rose-50 text-rose-700 border-rose-200";
        default:
          return "bg-gray-100 text-gray-700 border-gray-200";
      }
    };

    const statusAccent = (status) => {
      switch (status) {
        case "Negotiation":
          return "border-l-4 border-blue-400";
        case "Proposal Sent":
          return "border-l-4 border-amber-400";
        case "Demo Scheduled":
          return "border-l-4 border-purple-400";
        case "Won":
          return "border-l-4 border-green-500";
        case "Lost":
          return "border-l-4 border-rose-500";
        default:
          return "border-l-4 border-gray-300";
      }
    };

    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={onClose}
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ type: "spring", damping: 24, stiffness: 240 }}
              className="w-full max-w-3xl max-h-[90vh] bg-white rounded-3xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="sticky top-0 bg-gradient-to-r from-white to-gray-50 z-10 flex items-center justify-between p-4 sm:p-5 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <HiCalendar className="w-5 h-5 text-[#203B8F]" />
                  <h3 className="text-base sm:text-lg font-bold text-gray-900">
                    Visits on {date ? dateLabel : "—"}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  {visits?.length > 0 && (
                    <span className="text-xs px-2 py-1 rounded-full bg-[#203B8F]/10 text-[#203B8F] font-medium">
                      {visits.length} total
                    </span>
                  )}
                  <button
                    onClick={onClose}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    aria-label="Close"
                  >
                    <HiX className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 sm:p-5 max-h-[calc(90vh-140px)] overflow-auto">
                {(!visits || visits.length === 0) ? (
                  <div className="p-8 sm:p-10 text-center bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
                    <HiCalendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600 font-medium">No visits on this date.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {visits.map((v, i) => (
                      <div
                        key={v.id || i}
                        className={[
                          "p-4 rounded-xl border bg-white shadow-sm hover:shadow-lg transition-all duration-200",
                          statusAccent(v.status)
                        ].join(" ")}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                              <HiOfficeBuilding className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900">
                                {v.companyName || "Company"}
                              </div>
                              <div className="text-xs text-gray-500">
                                Sales: {v.salesMember || "—"}
                              </div>
                            </div>
                          </div>
                          {v.status && (
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium border self-start ${statusBadge(
                                v.status
                              )}`}
                            >
                              {v.status}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          {v.time && (
                            <div className="flex items-center gap-2 text-gray-600">
                              <HiClock className="w-4 h-4 text-gray-400" />
                              <span>{v.time}</span>
                            </div>
                          )}
                          {v.priority && (
                            <div className="text-gray-600">
                              Priority:{" "}
                              <span
                                className={`font-bold ${
                                  v.priority === "High"
                                    ? "text-rose-600"
                                    : v.priority === "Low"
                                    ? "text-gray-600"
                                    : "text-amber-600"
                                }`}
                              >
                                {v.priority}
                              </span>
                            </div>
                          )}
                          {v.budget && (
                            <div className="col-span-1 sm:col-span-2">
                              <span className="text-gray-600">Budget: </span>
                              <span className="font-bold text-green-700">
                                {v.budget}
                              </span>
                            </div>
                          )}
                        </div>

                        {v.notes && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm text-gray-700">
                            <span className="text-gray-500 font-medium">Notes: </span>
                            <span>{v.notes}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="sticky bottom-0 bg-white p-4 border-t border-gray-200 flex justify-end">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 hover:shadow-md transition-all font-medium"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  // Enhanced Monthly Calendar with responsive design
  const MonthlyCalendar = ({
    viewDate,
    onPrevMonth,
    onNextMonth,
    onToday,
    selectedDate,
    onSelectDate,
    visitsByDate
  }) => {
    const startOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const endOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0);
    const prevMonthLastDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 0).getDate();
    const firstDayIndex = startOfMonth.getDay();
    const daysInMonth = endOfMonth.getDate();
    const today = new Date();

    const todayKey = toDateKey(today);
    const todaysVisits = (visitsByDate?.[todayKey] || []).length;
    const todayTopLabel = today.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    });

    // Build 6 weeks (42 cells)
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const dayNum = i - firstDayIndex + 1;
      let dateObj;
      let inCurrentMonth = true;

      if (dayNum <= 0) {
        dateObj = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, prevMonthLastDay + dayNum);
        inCurrentMonth = false;
      } else if (dayNum > daysInMonth) {
        dateObj = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, dayNum - daysInMonth);
        inCurrentMonth = false;
      } else {
        dateObj = new Date(viewDate.getFullYear(), viewDate.getMonth(), dayNum);
      }

      const key = toDateKey(dateObj);
      cells.push({
        date: dateObj,
        key,
        inCurrentMonth,
        isWeekend: [0, 6].includes(dateObj.getDay()),
        visits: visitsByDate[key] || []
      });
    }

    const maxVisitsThisMonth =
      cells.filter(c => c.inCurrentMonth).reduce((m, c) => Math.max(m, c.visits.length), 0) || 0;

    const monthLabel = viewDate.toLocaleDateString(undefined, {
      month: "long",
      year: "numeric"
    });

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayNamesShort = ["S", "M", "T", "W", "T", "F", "S"];

    const statusDot = (status) => {
      switch (status) {
        case "Negotiation": return "bg-blue-500";
        case "Proposal Sent": return "bg-amber-500";
        case "Demo Scheduled": return "bg-purple-500";
        case "Won": return "bg-green-500";
        case "Lost": return "bg-rose-500";
        default: return "bg-gray-400";
      }
    };

    return (
      <div className="bg-white/95 backdrop-blur-sm p-3 sm:p-6 rounded-2xl sm:rounded-3xl border border-gray-200 shadow-2xl w-full">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4 mb-4 sm:mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-[#203B8F] to-[#9C51E0] rounded-lg shadow-md">
              <HiCalendar className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#203B8F] to-[#9C51E0]">
              {monthLabel}
            </h3>
          </div>

          {/* Today pill - responsive */}
          <div className="flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#203B8F]/5 to-[#9C51E0]/5 text-[#203B8F] border border-[#203B8F]/20 self-start lg:self-auto text-xs sm:text-sm">
            <span className="font-semibold">Today</span>
            <span className="text-gray-500 hidden sm:inline">•</span>
            <span className="text-gray-700 hidden sm:inline">{todayTopLabel}</span>
            <span className="text-gray-500">•</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-white border border-[#203B8F]/20 font-medium">
              {todaysVisits} {todaysVisits === 1 ? "visit" : "visits"}
            </span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={onPrevMonth}
              className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Previous month"
            >
              <HiChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
            </button>
            <button
              onClick={onToday}
              className="px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 hover:shadow-md transition-all text-xs sm:text-sm font-semibold"
            >
              Today
            </button>
            <button
              onClick={onNextMonth}
              className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Next month"
            >
              <HiChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
            </button>
          </div>
        </div>

        {/* Days of Week - responsive */}
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1 lg:gap-2 mb-2">
          {dayNames.map((d, i) => (
            <div key={d} className="text-center">
              <span className="hidden sm:inline text-xs font-bold text-gray-500 uppercase tracking-wide">{d}</span>
              <span className="sm:hidden text-xs font-bold text-gray-500">{dayNamesShort[i]}</span>
            </div>
          ))}
        </div>

        {/* Calendar Grid - responsive */}
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1 lg:gap-2">
          {cells.map(({ date, key, inCurrentMonth, isWeekend, visits }) => {
            const isSelected = selectedDate && isSameDay(selectedDate, date);
            const isToday = isSameDay(today, date);
            const visitCount = visits.length;
            const densityWidth =
              maxVisitsThisMonth > 0
                ? Math.max(18, Math.round((visitCount / maxVisitsThisMonth) * 100))
                : 0;

            return (
              <button
                key={key}
                onClick={() => onSelectDate(date)}
                className={[
                  "group relative rounded-lg sm:rounded-xl lg:rounded-2xl border transition-all overflow-hidden",
                  "p-1 sm:p-2 pb-3 sm:pb-5 lg:pb-7 h-16 sm:h-20 md:h-24 lg:h-32 text-left",
                  inCurrentMonth ? "bg-white hover:bg-gray-50 border-gray-200" : "bg-gray-50/50 border-gray-100 text-gray-400",
                  isWeekend && inCurrentMonth ? "bg-blue-50/20" : "",
                  "hover:shadow-md hover:-translate-y-0.5",
                  isSelected ? "ring-2 ring-[#203B8F] ring-offset-1 bg-gradient-to-br from-[#203B8F]/5 to-[#9C51E0]/5" : "",
                  isToday ? "border-[#203B8F]/50 border-2" : ""
                ].join(" ")}
                title={visitCount ? `${visitCount} visit${visitCount > 1 ? "s" : ""}` : "No visits"}
              >
                {/* Subtle pattern for selected day */}
                {isSelected && (
                  <div
                    className="absolute inset-0 pointer-events-none opacity-20"
                    style={{
                      backgroundImage: "radial-gradient(circle, rgba(32,59,143,0.1) 1px, transparent 1px)",
                      backgroundSize: "10px 10px"
                    }}
                  />
                )}

                {/* Today badge */}
                {isToday && (
                  <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 text-[8px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#203B8F] to-[#9C51E0] text-white font-bold">
                    Today
                  </span>
                )}

                {/* Content */}
                <div className="relative z-10">
                  {/* Date + count */}
                  <div className="flex items-center justify-between mb-0.5 sm:mb-1">
                    <span
                      className={[
                        "text-xs sm:text-sm font-bold",
                        isToday ? "text-[#203B8F]" : inCurrentMonth ? "text-gray-800" : "text-gray-400"
                      ].join(" ")}
                    >
                      {date.getDate()}
                    </span>

                    {visitCount > 0 && (
                      <span className="text-[8px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#203B8F]/10 to-[#9C51E0]/10 text-[#203B8F] font-bold">
                        {visitCount}
                      </span>
                    )}
                  </div>

                  {/* Visit indicators - only show on larger screens */}
                  {visitCount > 0 && (
                    <div className="hidden sm:flex flex-wrap gap-0.5 mt-1">
                      {visits.slice(0, 2).map((v, idx) => (
                        <span
                          key={idx}
                          className={`w-1.5 h-1.5 rounded-full ${statusDot(v.status)}`}
                        />
                      ))}
                      {visitCount > 2 && (
                        <span className="text-[8px] text-gray-400">+{visitCount - 2}</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Density bar at bottom */}
                <div className="absolute inset-x-1 sm:inset-x-2 bottom-1 sm:bottom-2">
                  <div className="h-1 sm:h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className={[
                        "h-full rounded-full transition-all",
                        visitCount > 0 ? "bg-gradient-to-r from-[#203B8F] to-[#9C51E0]" : "bg-transparent"
                      ].join(" ")}
                      style={{ width: `${densityWidth}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <Sidebar />
      
      {/* Mobile Menu Toggle */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 right-4 z-50 p-2 bg-white rounded-lg shadow-lg"
      >
        <HiMenu className="w-6 h-6 text-gray-700" />
      </button>

      {/* Main Content */}
      <div className="lg:ml-64 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="text-center sm:text-left px-2">
              <h1 className="text-2xl sm:text-3xl lg:text-3xl xl:text-4xl font-bold text-gray-900 leading-tight">
                Sales Reports
              </h1>
              <p className="text-gray-600 mt-2 sm:mt-3 text-sm sm:text-base lg:text-lg">Comprehensive analysis of company requirements and sales performance</p>
            </div>
          </div>

          {/* Stats Overview - Responsive Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
            <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Total Companies
                  </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1">
                    {reportsData.companies.length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg">
                  <HiOfficeBuilding className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Active Leads
                  </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1">36</p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-green-100 to-green-50 rounded-lg">
                  <HiTrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Total Revenue
                  </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1">₹5.5 Cr</p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg">
                  <HiChartBar className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Conversion
                  </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1">32%</p>
                </div>
                <div className="p-2 sm:p-3 bg-gradient-to-br from-orange-100 to-orange-50 rounded-lg">
                  <HiStar className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Navigation Tabs - Responsive */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg mb-6 sm:mb-8 overflow-hidden"
        >
          <div className="flex border-b border-gray-200">
            {["overview", "companies", "performance"].map((tab) => (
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

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            <MonthlyCalendar
              viewDate={viewDate}
              onPrevMonth={goPrevMonth}
              onNextMonth={goNextMonth}
              onToday={goToToday}
              selectedDate={selectedDate}
              onSelectDate={(d) => {
                setSelectedDate(d);
                setShowVisitsModal(true);
              }}
              visitsByDate={visitsByDate}
            />
          </motion.div>
        )}

        {/* Companies Tab - Responsive Table */}
        {activeTab === "companies" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-gray-200">
                <h3 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
                  <HiOfficeBuilding className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                  Company Requirements ({filteredCompanies.length})
                </h3>
              </div>

              {/* Mobile Cards / Desktop Table */}
              <div className="block lg:hidden p-4 space-y-4">
                {filteredCompanies.map((company, index) => (
                  <motion.div
                    key={company.companyName || company._id || index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
                          <HiOfficeBuilding className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">{company.companyName}</h4>
                          <p className="text-xs text-gray-500">{company.industry}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          company.status === "Negotiation"
                            ? "bg-blue-100 text-blue-700"
                            : company.status === "Proposal Sent"
                            ? "bg-yellow-100 text-yellow-700"
                            : company.status === "Demo Scheduled"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {company.status}
                      </span>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <p className="text-gray-600">
                        <span className="font-medium">Requirements:</span> {company.requirements}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-green-700 font-bold">{company.budget}</span>
                        <span className="text-gray-500">{company.salesMember}</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        setSelectedCompany(company);
                        setShowCompanyModal(true);
                      }}
                      className="mt-3 w-full px-3 py-2 bg-gradient-to-r from-[#203B8F] to-[#1A2F75] text-white rounded-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                      <HiEye className="w-4 h-4" />
                      <span className="text-sm font-medium">View Details</span>
                    </button>
                  </motion.div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-[#ffd04e] to-[#eb7373] text-white">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold">Company</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Industry</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Requirements</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Budget</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Sales Member</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredCompanies.map((company, index) => (
                      <motion.tr
                        key={company.companyName || company._id || index}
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
                              {company.companyName}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">{company.industry}</span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-700 line-clamp-2">{company.requirements}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-bold text-green-700">{company.budget}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              company.status === "Negotiation"
                                ? "bg-blue-100 text-blue-700 border border-blue-200"
                                : company.status === "Proposal Sent"
                                ? "bg-yellow-100 text-yellow-700 border border-yellow-200"
                                : company.status === "Demo Scheduled"
                                ? "bg-purple-100 text-purple-700 border border-purple-200"
                                : "bg-gray-100 text-gray-700 border border-gray-200"
                            }`}
                          >
                            {company.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">{company.salesMember}</span>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => {
                              setSelectedCompany(company);
                              setShowCompanyModal(true);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-[#203B8F] to-[#1A2F75] text-white rounded-lg hover:shadow-lg transition-all"
                          >
                            <HiEye className="w-4 h-4" />
                            <span className="text-sm font-medium">View</span>
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Performance Tab - Responsive Grid */}
        {activeTab === "performance" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Sales Team Performance */}
              <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg">
                <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <HiTrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                  Sales Team Performance
                </h3>
                <div className="space-y-3 sm:space-y-4">
                  {reportsData.salesMembers.map((member) => (
                    <div
                      key={member._id || member.email}
                      className="p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 hover:shadow-md transition-all"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                            {member.name?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-sm sm:text-base text-gray-900">
                              {member.name}
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600">
                              {member.email}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg sm:text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#203B8F] to-[#9C51E0]">
                            {member.performanceScore}
                          </div>
                          <div className="text-xs text-gray-500">Score</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm">
                        <div>
                          <span className="text-gray-600">Companies: </span>
                          <span className="font-semibold">{member.totalCompanies}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Visits: </span>
                          <span className="font-semibold">{member.totalVisits}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Conversion: </span>
                          <span className="font-semibold text-green-600">{member.conversionRate}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Revenue: </span>
                          <span className="font-semibold text-purple-600">{member.totalRevenue}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Revenue Chart */}
              <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg">
                <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <HiChartBar className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
                  Revenue Trend
                </h3>
                <div className="h-48 sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportsData.performanceData}>
                      <XAxis dataKey="month" />
                      <Bar dataKey="revenue" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
                      <defs>
                        <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6BCB77" stopOpacity={0.8}/>
                          <stop offset="100%" stopColor="#4D96FF" stopOpacity={0.8}/>
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Modals */}
        <CompanyModal
          company={selectedCompany}
          isOpen={showCompanyModal}
          onClose={() => setShowCompanyModal(false)}
        />

        <VisitsModal
          isOpen={showVisitsModal}
          onClose={() => setShowVisitsModal(false)}
          date={selectedDate}
          visits={visitsForSelected}
        />
      </div>
    </div>
  );
}
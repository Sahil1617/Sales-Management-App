import React, { useState, useEffect } from "react";
import api from "../api/index.js";
import { motion } from "framer-motion";
import { HiOfficeBuilding, HiChevronDown, HiUser, HiCalendar, HiPhone, HiMail, HiDocumentText, HiCube, HiChat, HiBriefcase } from "react-icons/hi";
import Sidebar from "../components/Sidebar";

const CompaniesPage = () => {
  const [members, setMembers] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api
      .get("/admin/journeys-by-member")
      .then((res) => {
        if (!mounted) return;
        const m = (res.data.members || []).map((item) => ({
          id: item._id,
          name: item.salesMemberName || "Unknown",
          journeys: item.journeys || []
        }));
        setMembers(m);
      })
      .catch((err) => {
        console.error(err);
        setMembers([]);
      })
      .finally(() => mounted && setLoading(false));
    return () => (mounted = false);
  }, []);

  const toggle = (id) => setExpanded((s) => ({ ...s, [id]: !s[id] }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50">
      <Sidebar />
      
      {/* Main Content with responsive left margin for sidebar */}
      <div className="lg:ml-64 p-4 sm:p-6 lg:p-8 transition-all duration-300">
        <div className="max-w-7xl mx-auto">
          
          {/* Header Section */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 sm:mb-8 lg:mb-10"
          >
            <div className="text-center sm:text-left px-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 leading-tight">
                Total Sales Journeys by Team Members
              </h1>
              <p className="text-gray-600 mt-2 sm:mt-3 text-sm sm:text-base lg:text-lg">View sales journeys and track interactions with your corporate clients</p>
            </div>
          </motion.div>

          {/* Loading State */}
          {loading ? (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 sm:py-28 lg:py-32"
            >
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 sm:h-20 sm:w-20 border-b-4 border-orange-500"></div>
                <div className="animate-ping absolute inset-0 rounded-full h-16 w-16 sm:h-20 sm:w-20 border-2 border-orange-300 opacity-30"></div>
              </div>
              <p className="text-gray-600 mt-6 text-base sm:text-lg font-medium">Loading sales journeys...</p>
            </motion.div>
          ) : members.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl sm:rounded-3xl shadow-xl p-8 sm:p-12 lg:p-16 text-center"
            >
              <div className="p-4 sm:p-6 bg-gray-100 rounded-full w-fit mx-auto mb-4 sm:mb-6">
                <HiBriefcase className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 text-gray-400" />
              </div>
              <p className="text-gray-500 text-lg sm:text-xl font-medium">No journeys found</p>
              <p className="text-gray-400 mt-2 text-sm sm:text-base">Sales journeys will appear here once created</p>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-4 sm:space-y-6"
            >
              {members.map((m, index) => (
                <motion.div 
                  key={m.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100"
                >
                  {/* Member Header */}
                  <div className="p-4 sm:p-6 bg-gradient-to-r from-blue-50 via-white to-orange-50">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-orange-500 to-blue-500 rounded-xl shadow-md flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-lg sm:text-xl font-bold">
                            {m.name?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">{m.name}</h2>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-2">
                            <span className="inline-flex items-center px-2.5 sm:px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap">
                              {m.journeys.length} {m.journeys.length === 1 ? 'journey' : 'journeys'}
                            </span>
                            {m.journeys.length > 0 && (
                              <span className="text-xs sm:text-sm text-gray-500 truncate">
                                Last: {new Date(Math.max(...m.journeys.map(j => new Date(j.createdAt || 0)))).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => toggle(m.id)} 
                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-blue-700 active:scale-95 sm:hover:scale-105 transition-all duration-200 shadow-lg text-sm sm:text-base"
                      >
                        <span>{expanded[m.id] ? "Hide" : "Show"} Details</span>
                        <HiChevronDown className={`w-4 h-4 sm:w-5 sm:h-5 transform transition-transform duration-300 ${expanded[m.id] ? "rotate-180" : ""}`} />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {expanded[m.id] && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      transition={{ duration: 0.3 }}
                      className="p-4 sm:p-6 bg-gradient-to-b from-gray-50 to-white border-t border-gray-100"
                    >
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                        {m.journeys.map((j, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="group bg-white rounded-xl sm:rounded-2xl border-2 border-gray-200 hover:border-orange-300 hover:shadow-xl transition-all duration-300 overflow-hidden"
                          >
                            {/* Journey Card Header */}
                            <div className="bg-gradient-to-r from-orange-50 to-blue-50 p-3 sm:p-4 border-b border-gray-100">
                              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  <HiOfficeBuilding className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 flex-shrink-0" />
                                  <h3 className="font-bold text-base sm:text-lg text-gray-800 group-hover:text-orange-600 transition-colors truncate">
                                    {j.companyName || "Unknown Company"}
                                  </h3>
                                </div>
                                <div className="flex items-center gap-1.5 text-xs text-gray-500 bg-white px-2.5 sm:px-3 py-1.5 rounded-lg shadow-sm whitespace-nowrap">
                                  <HiCalendar className="w-3.5 h-3.5" />
                                  <span className="hidden sm:inline">{new Date(j.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                  <span className="sm:hidden">{new Date(j.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                </div>
                              </div>
                            </div>

                            {/* Journey Card Body */}
                            <div className="p-4 sm:p-5 space-y-3 sm:space-y-4">
                              {/* Client Info */}
                              <div className="flex items-start gap-2 sm:gap-3">
                                <div className="p-1.5 sm:p-2 bg-blue-50 rounded-lg flex-shrink-0">
                                  <HiUser className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Client Details</p>
                                  <p className="text-sm font-medium text-gray-800 truncate">{j.clientName || "Not specified"}</p>
                                  <div className="flex flex-col sm:flex-row sm:flex-wrap gap-1.5 sm:gap-2 mt-1.5">
                                    {j.clientPhone && (
                                      <span className="inline-flex items-center gap-1 text-xs text-gray-600 truncate">
                                        <HiPhone className="w-3 h-3 flex-shrink-0" /> 
                                        <span className="truncate">{j.clientPhone}</span>
                                      </span>
                                    )}
                                    {j.clientEmail && (
                                      <span className="inline-flex items-center gap-1 text-xs text-gray-600 truncate">
                                        <HiMail className="w-3 h-3 flex-shrink-0" /> 
                                        <span className="truncate">{j.clientEmail}</span>
                                      </span>
                                    )}
                                    {!j.clientPhone && !j.clientEmail && (
                                      <span className="text-xs text-gray-400 italic">No contact info</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Requirements */}
                              <div className="flex items-start gap-2 sm:gap-3">
                                <div className="p-1.5 sm:p-2 bg-green-50 rounded-lg flex-shrink-0">
                                  <HiDocumentText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Requirements</p>
                                  <p className="text-sm text-gray-700 leading-relaxed break-words">
                                    {Array.isArray(j.requirements) ? j.requirements.join(", ") : (j.requirements || "Not specified")}
                                  </p>
                                </div>
                              </div>

                              {/* Products */}
                              <div className="flex items-start gap-2 sm:gap-3">
                                <div className="p-1.5 sm:p-2 bg-purple-50 rounded-lg flex-shrink-0">
                                  <HiCube className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Products</p>
                                  <p className="text-sm text-gray-700 leading-relaxed break-words">
                                    {Array.isArray(j.products) ? j.products.join(", ") : (j.products || "Not specified")}
                                  </p>
                                </div>
                              </div>

                              {/* Feedback */}
                              {j.feedback && (
                                <div className="pt-3 mt-3 border-t border-gray-100">
                                  <div className="flex items-start gap-2 sm:gap-3">
                                    <div className="p-1.5 sm:p-2 bg-amber-50 rounded-lg flex-shrink-0">
                                      <HiChat className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Feedback</p>
                                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 rounded-lg border border-blue-100">
                                        <p className="text-sm text-gray-700 leading-relaxed break-words">
                                          {typeof j.feedback === 'string' ? j.feedback : (j.feedback.text || JSON.stringify(j.feedback))}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompaniesPage;
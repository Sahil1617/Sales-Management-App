import React, { useEffect, useState } from "react";
import api from "../api";
import Sidebar from "../components/Sidebar";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
   XAxis, YAxis, CartesianGrid, 
  AreaChart, Area
} from "recharts";
import { motion } from "framer-motion";
import {
  HiUsers, HiCheckCircle, HiEye,
  HiRefresh, HiInformationCircle, HiOfficeBuilding,
  HiChartPie, HiLocationMarker 
} from "react-icons/hi";

// Professional color palette
const PROFESSIONAL_COLORS = [
  "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", 
  "#EC4899", "#14B8A6", "#F97316", "#6366F1", "#84CC16"
];

const CARD_GRADIENTS = [
  "from-blue-50 to-blue-100/60",
  "from-emerald-50 to-emerald-100/60",
  "from-violet-50 to-violet-100/60"
];

export default function AdminLayout() {
  const [stats, setStats] = useState({
    pie: [], totals: { totalSalesMembers: 0, activeCount: 0, totalVisits: 0 },
    companyData: [], memberVisits: []
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [isConnected, setIsConnected] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await api.get("/admin/stats");
      setStats(res.data);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchCompanies();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const fetchCompanies = async () => {
    try {
      setLoadingCompanies(true);
      const res = await api.get('/admin/companies');
      setCompanies(res.data.companies);
    } catch (error) {
      console.error('Failed to fetch companies:', error);
    } finally {
      setLoadingCompanies(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center ml-0 lg:ml-60">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center"
          >
            <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600 font-medium text-sm sm:text-base">Loading dashboard...</p>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className="flex-1 mt-4 sm:mt-6 lg:mt-8 p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 overflow-auto ml-0 lg:ml-64 pt-16 lg:pt-4">
        {/* Header */}
        <motion.div 
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 bg-clip-text">
              Dashboard Overview
            </h1>
            <p className="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">Welcome back! Here's your performance summary</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all shadow-sm"
          >
            <HiRefresh className={`w-4 h-4 sm:w-5 sm:h-5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="font-medium text-sm sm:text-base">Refresh</span>
          </motion.button>
        </motion.div>

        {/* Stats Cards */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, staggerChildren: 0.1 }}
        >
          <StatCard 
            title="Total Sales Members" 
            value={stats.totals.totalSalesMembers} 
            gradient={CARD_GRADIENTS[0]}
            icon={<HiUsers className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />}
            color="#3B82F6"
          />
          <StatCard 
            title="Active Members" 
            value={stats.totals.activeCount} 
            gradient={CARD_GRADIENTS[1]}
            icon={<HiCheckCircle className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />}
            color="#10B981"
          />
          <StatCard 
            title="Total Visits" 
            value={stats.totals.totalVisits} 
            gradient={CARD_GRADIENTS[2]}
            icon={<HiEye className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />}
            color="#8B5CF6"
          />
        </motion.div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
          {/* Pie Chart Section */}
          <motion.div 
            className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm lg:col-span-2"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-3">
              <div className="flex-1">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <div className="p-1.5 sm:p-2 bg-purple-50 rounded-lg">
                    <HiChartPie className="text-purple-600 w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
                  </div>
                  Team Performance
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">Active vs Inactive Members</p>
              </div>
              <div className="p-1.5 sm:p-2 bg-gray-50 rounded-lg border border-gray-100">
                <HiInformationCircle className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
              </div>
            </div>

            {/* Pie Chart */}
            <div className="h-48 sm:h-56 lg:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  {stats?.pie && (
                    <>
                      <Pie
                        data={stats.pie}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={window.innerWidth < 640 ? 55 : window.innerWidth < 1024 ? 70 : 85}
                        innerRadius={window.innerWidth < 640 ? 30 : 40}
                        label={({ name, percent }) => window.innerWidth >= 640 ? `${name}: ${(percent * 100).toFixed(0)}%` : `${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                        startAngle={90}
                        endAngle={-270}
                        animationDuration={1000}
                      >
                        {stats.pie.map((entry, index) => (
                          <Cell 
                            key={index} 
                            fill={PROFESSIONAL_COLORS[index % PROFESSIONAL_COLORS.length]}
                            stroke="#fff"
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            const percentage = ((data.value / stats.totals.totalSalesMembers) * 100).toFixed(1);
                            
                            return (
                              <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-200 shadow-lg max-w-xs">
                                <div className="flex items-center gap-2 mb-2">
                                  <div 
                                    className="w-3 h-3 sm:w-4 sm:h-4 rounded-full" 
                                    style={{ backgroundColor: payload[0].color }}
                                  ></div>
                                  <p className="font-medium text-sm sm:text-base text-gray-900">{data.name}</p>
                                </div>
                                <p className="text-xs sm:text-sm text-gray-600 mb-1">{data.value} members ({percentage}%)</p>
                                {data.members?.length > 0 && (
                                  <>
                                    <div className="w-full h-px bg-gray-100 my-2"></div>
                                    <p className="text-xs font-medium text-gray-500 mb-2">Member List:</p>
                                    <div className="max-h-24 sm:max-h-32 overflow-y-auto text-xs sm:text-sm space-y-1">
                                      {data.members.map((m, idx) => (
                                        <div key={idx} className="py-1 border-b border-gray-100 last:border-b-0 flex items-center">
                                          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-purple-400 rounded-full mr-2 flex-shrink-0"></div>
                                          <span className="truncate">{m}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </>
                  )}
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Performance Metrics */}
            <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-xs sm:text-sm font-medium text-gray-700">Active</span>
                  </div>
                  <p className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1">{stats.totals.activeCount}</p>
                  <p className="text-xs text-gray-500">Engaged members</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-emerald-500 rounded-full"></div>
                    <span className="text-xs sm:text-sm font-medium text-gray-700">Inactive</span>
                  </div>
                  <p className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1">{stats.totals.totalSalesMembers - stats.totals.activeCount}</p>
                  <p className="text-xs text-gray-500">Available members</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Company List Section */}
          <motion.div 
            className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm lg:col-span-3"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-3">
              <div className="flex-1">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <div className="p-1.5 sm:p-2 bg-indigo-50 rounded-lg">
                    <HiOfficeBuilding className="text-indigo-600 w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
                  </div>
                  Company Portfolio
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">All registered companies & locations</p>
              </div>
              <span className="text-xs sm:text-sm font-medium bg-indigo-50 text-indigo-700 px-2 sm:px-3 py-1 rounded-full">
                {companies.length} companies
              </span>
            </div>

            {loadingCompanies ? (
              <div className="flex items-center justify-center h-48 sm:h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-4 border-indigo-500 border-t-transparent mx-auto"></div>
                  <p className="text-gray-500 text-sm mt-3">Loading company data...</p>
                </div>
              </div>
            ) : companies.length > 0 ? (
              <div className="space-y-3 sm:space-y-4 max-h-[350px] sm:max-h-[400px] lg:max-h-[480px] overflow-y-auto pr-1 sm:pr-2">
                {companies.map((company, index) => (
                  <motion.div 
                    key={company.companyName || index}
                    className="p-3 sm:p-4 lg:p-5 bg-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 transition-all group hover:shadow-md"
                    whileHover={{ y: -2, scale: 1.005 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div className="flex justify-between items-start mb-3 sm:mb-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-medium text-sm sm:text-base flex-shrink-0">
                            {(company.companyName && company.companyName.charAt(0)) || "?"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-medium text-sm sm:text-base lg:text-lg text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                              {company.companyName || "Unknown Company"}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">Registered company</p>
                          </div>
                        </div>
                      </div>
                      <span className="text-xs sm:text-sm font-medium bg-white text-gray-700 px-2 sm:px-3 py-1 rounded-full border border-gray-200 flex-shrink-0 ml-2">
                        #{index + 1}
                      </span>
                    </div>
                    
                    {company.locations && company.locations.length > 0 ? (
                      <div className="mt-3 sm:mt-4">
                        <div className="flex items-center gap-2 mb-2 sm:mb-3">
                          <HiLocationMarker className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500 flex-shrink-0" />
                          <span className="text-xs sm:text-sm font-medium text-gray-700">Locations:</span>
                          <span className="text-xs sm:text-sm text-blue-600 bg-blue-50 px-2 py-0.5 sm:py-1 rounded-full">
                            {company.locations.length} sites
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {company.locations.slice(0, 4).map((loc, idx) => (
                            <div 
                              key={idx} 
                              className="flex items-center gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-white rounded-lg border border-gray-200"
                            >
                              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-400 rounded-full flex-shrink-0"></div>
                              <span className="text-xs sm:text-sm text-gray-700 truncate">{loc}</span>
                            </div>
                          ))}
                          {company.locations.length > 4 && (
                            <div className="px-2 sm:px-3 py-1.5 sm:py-2 bg-white rounded-lg text-xs sm:text-sm text-gray-600 border border-gray-200">
                              +{company.locations.length - 4} more locations
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-white rounded-lg border border-gray-200">
                        <HiInformationCircle className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                        <span className="text-xs sm:text-sm text-gray-600">No locations registered</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="h-48 sm:h-64 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                  <HiOfficeBuilding className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
                </div>
                <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No companies found</h3>
                <p className="text-gray-500 text-xs sm:text-sm">Start adding companies to see them here</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Wave Graphs Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Sales Members Wave Graph */}
          <motion.div 
            className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4 sm:mb-6">Sales Members Trend</h2>
            <div className="h-48 sm:h-56 lg:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.memberVisits}>
                  <defs>
                    <linearGradient id="memberGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" style={{ fontSize: window.innerWidth < 640 ? '10px' : '12px' }} />
                  <YAxis style={{ fontSize: window.innerWidth < 640 ? '10px' : '12px' }} />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="totalCompanies" 
                    stroke="#3B82F6" 
                    fill="url(#memberGradient)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Companies Visited Wave Graph */}
          <motion.div 
            className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4 sm:mb-6">Companies Visited Trend</h2>
            <div className="h-48 sm:h-56 lg:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.memberVisits}>
                  <defs>
                    <linearGradient id="companyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" style={{ fontSize: window.innerWidth < 640 ? '10px' : '12px' }} />
                  <YAxis style={{ fontSize: window.innerWidth < 640 ? '10px' : '12px' }} />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="totalCompanies" 
                    stroke="#10B981" 
                    fill="url(#companyGradient)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Company Data Table */}
        <motion.div 
          className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Company Performance</h2>
            <p className="text-gray-600 text-xs sm:text-sm mt-1">Detailed breakdown by company</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-3 sm:p-4 text-left text-xs sm:text-sm font-medium text-gray-700">Company</th>
                  <th className="p-3 sm:p-4 text-left text-xs sm:text-sm font-medium text-gray-700">Total Members</th>
                  <th className="p-3 sm:p-4 text-left text-xs sm:text-sm font-medium text-gray-700">Active Members</th>
                  <th className="p-3 sm:p-4 text-left text-xs sm:text-sm font-medium text-gray-700">Total Visits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stats?.companyData.map((c, idx) => (
                  <motion.tr 
                    key={idx} 
                    whileHover={{ backgroundColor: "rgba(249,250,251,1)" }}
                    className="transition-colors"
                  >
                    <td className="p-3 sm:p-4 font-medium text-sm text-gray-900">{c.company}</td>
                    <td className="p-3 sm:p-4 text-sm text-gray-700">{c.totalMembers}</td>
                    <td className="p-3 sm:p-4">
                      <span className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-medium ${
                        c.activeMembers > 0 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}>
                        {c.activeMembers}
                      </span>
                    </td>
                    <td className="p-3 sm:p-4">
                      <span className="text-sm text-gray-700 font-medium">{c.visits}</span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

function StatCard({ title, value, gradient, icon, color }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      className={`bg-gradient-to-br ${gradient} p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col relative overflow-hidden group`}
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h3 className="text-xs sm:text-sm font-medium text-gray-700">{title}</h3>
          <div className="p-1.5 sm:p-2 rounded-lg bg-white/60 shadow-sm">
            {icon}
          </div>
        </div>
        <p className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-semibold text-gray-900">{value}</p>
        <div className="w-12 sm:w-16 h-0.5 sm:h-1 bg-gradient-to-r from-current to-transparent mt-2 opacity-40" style={{ color }}></div>
      </div>
    </motion.div>
  );
}
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HiUsers,
  HiUser,
  HiMail,
  HiPhone,
  HiChartPie,
  HiRefresh,
  HiSearch,
} from "react-icons/hi";
import api from "../api";
import Sidebar from "../components/Sidebar";

function ManagerCard({ manager, team = [] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, scale: 1.002 }}
      className="relative group rounded-2xl sm:rounded-3xl p-[2px] bg-gradient-to-tr from-[#203B8F] via-[#9C51E0] to-[#EE7B00] shadow-xl hover:shadow-2xl transition-all w-full"
    >
      <div className="bg-white/85 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/50 overflow-hidden w-full">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-white/60 bg-gradient-to-r from-white/70 to-white/40">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Manager Info */}
            <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#203B8F] to-[#9C51E0] text-white flex items-center justify-center text-lg sm:text-2xl font-bold ring-4 ring-white/60 shadow-inner flex-shrink-0">
                {manager.name?.charAt(0) || "M"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-gray-900 text-base sm:text-xl leading-tight truncate">
                  {manager.name}
                </div>
                <div className="text-xs sm:text-sm text-gray-500 truncate mt-0.5">
                  {manager.email || "-"}
                </div>
              </div>
            </div>
            
            {/* Team Count Badge */}
            <div className="flex items-center gap-2 text-xs sm:text-sm w-full sm:w-auto">
              <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium w-full sm:w-auto justify-center">
                <HiUsers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {team.length} team {team.length === 1 ? 'member' : 'members'}
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6">
          {team.length === 0 ? (
            <div className="text-gray-500 text-sm bg-white/70 border border-gray-100 rounded-xl p-4 sm:p-5 text-center">
              No team members assigned.
            </div>
          ) : (
            // Responsive grid: 1 column on mobile, 2 on larger screens for better space usage
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-5">
              {team.map((m, idx) => (
                <motion.div
                  key={m._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-4 sm:p-5 rounded-xl sm:rounded-2xl border border-gray-100 bg-white/90 hover:bg-white hover:shadow-md transition-all w-full"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    {/* Avatar */}
                    <div
                      className={`w-11 h-11 sm:w-14 sm:h-14 text-white rounded-lg sm:rounded-xl flex items-center justify-center text-base sm:text-lg font-semibold shadow flex-shrink-0
                      ${
                        [
                          "bg-gradient-to-br from-orange-500 to-pink-500",
                          "bg-gradient-to-br from-teal-500 to-emerald-500",
                          "bg-gradient-to-br from-indigo-500 to-purple-500",
                          "bg-gradient-to-br from-rose-500 to-orange-500",
                        ][idx % 4]
                      }
                    `}
                    >
                      {m.name?.charAt(0) || "U"}
                    </div>
                    
                    {/* Member Info */}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900 flex items-start gap-2 text-sm sm:text-base leading-tight">
                        <HiUser className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 shrink-0 mt-0.5" />
                        <span className="break-words">{m.name}</span>
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600 flex items-start gap-2 mt-1.5 sm:mt-2">
                        <HiMail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 shrink-0 mt-0.5" />
                        <span className="break-words">{m.email}</span>
                      </div>
                      {m.phone && (
                        <div className="text-xs sm:text-sm text-gray-600 flex items-start gap-2 mt-1.5 sm:mt-2">
                          <HiPhone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 shrink-0 mt-0.5" />
                          <span className="break-words">{m.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Report Button - Full width on mobile */}
                  <div className="mt-3 sm:mt-4">
                    <Link
                      to={`/admin/report/${m._id}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 active:scale-95 transition-all font-medium"
                    >
                      <HiChartPie className="w-4 h-4" />
                      View Report
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Subtle blurred accents */}
      <div className="pointer-events-none absolute -z-10 -top-6 -right-6 sm:-top-8 sm:-right-8 w-20 h-20 sm:w-28 sm:h-28 bg-blue-200/30 rounded-full blur-2xl" />
      <div className="pointer-events-none absolute -z-10 -bottom-6 -left-6 sm:-bottom-8 sm:-left-8 w-24 h-24 sm:w-32 sm:h-32 bg-purple-200/30 rounded-full blur-2xl" />
    </motion.div>
  );
}

export default function AdminManagers() {
  const [managers, setManagers] = useState([]);
  const [teams, setTeams] = useState({}); // managerId -> array of users
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");

  const load = async () => {
    setRefreshing(true);
    try {
      const res = await api.get("/admin/managers");
      const mgrs = res.data.managers || [];
      setManagers(mgrs);
      // Fetch team for each manager via existing endpoint /admin/members?managerId=
      const results = await Promise.all(
        mgrs.map((m) =>
          api
            .get(`/admin/members?managerId=${m._id}`)
            .then((r) => ({ id: m._id, members: r.data.members || [] }))
        )
      );
      const grouped = Object.fromEntries(results.map((r) => [r.id, r.members]));
      setTeams(grouped);
    } catch (e) {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredManagers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return managers;
    return managers.filter(
      (m) =>
        m.name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        (m.phone || "").includes(q)
    );
  }, [managers, query]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 relative">
      {/* Sidebar on the left */}
      <Sidebar />

      {/* Background accents */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-20 -left-10 w-48 h-48 sm:w-64 sm:h-64 bg-[#9C51E0]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 -right-10 w-56 h-56 sm:w-72 sm:h-72 bg-[#EE7B00]/20 rounded-full blur-3xl" />
      </div>

      {/* Main content (responsive margin for sidebar) */}
      <div className="lg:ml-64 p-4 sm:p-6 lg:p-8 transition-all duration-300">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 sm:mb-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 sm:mb-0">
            {/* Title Section */}
            <div className="w-full sm:w-auto">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
                Managers & Teams
              </h1>
              <p className="text-gray-600 mt-1.5 sm:mt-2 text-sm sm:text-base">
                View managers and the sales members in each team
              </p>
            </div>
            
            {/* Refresh Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={load}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-white/80 border border-white/30 rounded-xl hover:bg-white transition-all shadow-md"
            >
              <HiRefresh className={`w-4 h-4 sm:w-5 sm:h-5 ${refreshing ? "animate-spin" : ""}`} />
              <span className="font-medium text-sm sm:text-base">Refresh</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/85 backdrop-blur-sm border border-white/40 rounded-xl sm:rounded-2xl p-4 sm:p-5 shadow-md mb-6 sm:mb-7"
        >
          <div className="relative">
            <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search managers by name, email or phone"
              className="w-full pl-9 sm:pl-11 pr-3 py-2 sm:py-2.5 bg-transparent border-none focus:ring-0 focus:outline-none text-gray-700 placeholder-gray-500 text-sm sm:text-base"
            />
          </div>
        </motion.div>

        {/* Manager Cards Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-48 sm:h-64">
            <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-4 border-[#203B8F] border-t-transparent" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:gap-8">
            {filteredManagers.map((m, index) => (
              <motion.div
                key={m._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <ManagerCard manager={m} team={teams[m._id] || []} />
              </motion.div>
            ))}
            {filteredManagers.length === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/85 border border-white/40 rounded-xl sm:rounded-2xl p-8 sm:p-10 text-center text-gray-600 shadow-md"
              >
                <HiUsers className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-3 sm:mb-4" />
                <p className="text-base sm:text-lg font-medium mb-1">No managers found</p>
                <p className="text-sm text-gray-500">Try adjusting your search criteria</p>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
import React, { useEffect, useState, useRef } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { createPortal } from "react-dom";
import { IndianRupeeIcon } from 'lucide-react';
import {
  HiPlus,
  HiCheckCircle,
  HiXCircle,
  HiChat,
  HiDocumentText,
  HiLocationMarker,
  HiOfficeBuilding,
  HiPhone,
  HiClipboardList,
  HiLogout,
  HiUser,
  HiMail,
  HiMap,
  HiChartPie,
  HiViewGrid,
  HiClipboardList as HiClipboardList2,
  HiUserGroup,
  HiCurrencyRupee,
  HiIdentification,
  HiChevronLeft, 
  HiChevronRight,
  HiCalendar,
  HiCube, 
  HiInbox,
  HiX,
  HiChatAlt2 
} from "react-icons/hi";
import { FaWhatsapp } from "react-icons/fa";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import "leaflet-routing-machine";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Routing Control Component
const RoutingControl = ({ start, end }) => {
  const map = useMap();
  const routingControlRef = useRef(null);
  const [routingLoaded, setRoutingLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    import("leaflet-routing-machine").then(() => {
      if (isMounted) setRoutingLoaded(true);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!routingLoaded || !start || !end) return;

    // Remove existing routing control
    if (routingControlRef.current) {
      map.removeControl(routingControlRef.current);
    }

    // Create new routing control
    // eslint-disable-next-line
    routingControlRef.current = window.L.Routing.control({
      waypoints: [L.latLng(start.lat, start.lng), L.latLng(end.lat, end.lng)],
      routeWhileDragging: false,
      showAlternatives: false,
      addWaypoints: false,
      draggableWaypoints: false,
      fitSelectedRoutes: true,
      lineOptions: {
        styles: [{ color: "#203B8F", opacity: 0.8, weight: 5 }],
      },
      createMarker: function (i, waypoint, n) {
        return L.marker(waypoint.latLng, {
          icon: L.icon({
            iconUrl:
              i === 0
                ? "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png"
                : "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
            shadowUrl:
              "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41],
          }),
        });
      },
    }).addTo(map);

    return () => {
      if (routingControlRef.current) {
        map.removeControl(routingControlRef.current);
      }
    };
  }, [routingLoaded, map, start, end]);

  return null;
};

// Rainbow color palette for charts
const RAINBOW_COLORS = [
  "#F4B400",
  "#203B8F",
  "#FF6B6B",
  "#FF9F45",
  "#FFD93D",
  "#6BCB77",
  "#4D96FF",
  "#9C51E0",
  "#FF6B9D",
  "#00C897",
  "#FF7F3F",
];
const GLASS_GRADIENTS = [
  "from-[#FF6B6B]/20 to-[#FF9F45]/20",
  "from-[#6BCB77]/20 to-[#4D96FF]/20",
  "from-[#9C51E0]/20 to-[#FF6B9D]/20",
  "from-[#203B8F]/20 to-[#00C897]/20",
  "from-[#EE7B00]/20 to-[#FF9F45]/20",
];

const REQUIREMENT_PRICE_RANGES = {
  "Web Development": { min: 50000, max: 60000 },
  "App Development": { min: 60000, max: 65000 },
  IoT: { min: 70000, max: 80000 },
  "UI/UX": { min: 30000, max: 45000 },
  "AI/ML": { min: 80000, max: 90000 },
  "ERP & CRM Systems": { min: 90000, max: 95000 },
  "Custom Software Development": { min: 100000, max: 120000 },
  "MVP to Product": { min: 40000, max: 50000 },
};

// Sidebar options
const SIDEBAR_OPTIONS = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: <HiViewGrid className="w-6 h-6" />,
  },
  {
    key: "create",
    label: "Create Sale",
    icon: <HiPlus className="w-6 h-6" />,
  },
  {
    key: "allsales",
    label: "All Sales",
    icon: <HiClipboardList2 className="w-6 h-6" />,
  },
];

const SalesDashboard = () => {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [journeys, setJourneys] = useState([]);
  const [form, setForm] = useState({
    companyName: "",
    gstNo: "",
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    location: "",
    requirementOption: "",
    requirements: "",
    products: [""],
  });
  const [selectedRequirement, setSelectedRequirement] = useState("");
  const [message, setMessage] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [activeTab, setActiveTab] = useState("active");
  const [selectedDate, setSelectedDate] = useState(null);
  const [locationStatus, setLocationStatus] = useState("idle");
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const MONTHLY_TARGET = 12;
  const WEEKLY_TARGET = 3;

  const [stats, setStats] = useState({
    totalClients: 0,
    myClients: 0,
    totalVisits: 0,
    pie: [],
    visitsTrend: [],
    journeyStatusPie: [],
    activeJourneys: 0,
    completedJourneys: 0,
    myRevenue: 0,
    weeklyTargetCompleted: 0,
    monthlyTargetCompleted: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // NEW: Today's Attendance state (no geolocation)
  const [todayAttendance, setTodayAttendance] = useState({
    marked: false,
    markedAt: null,
  });
  const [markingToday, setMarkingToday] = useState(false);

  // Fetch user's journeys
  const fetchJourneys = async () => {
    try {
      const res = await api.get("/sales-journey");
      setJourneys(res.data.journeys);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch dashboard stats
  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await api.get("/sales-journey/dashboard-stats");
      setStats({
        ...res.data,
        weeklyTargetCompleted: res.data.weeklyTargetCompleted ?? 0,
        monthlyTargetCompleted: res.data.monthlyTargetCompleted ?? 0,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    api.get("/users/me").then(res => setUser(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchJourneys();
    fetchStats();
  }, []);

  useEffect(() => {
    const watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        try {
          setLocationStatus("tracking");
          const activeJourney = journeys.find((j) => !j.meetClosed);
          if (!activeJourney) return;

          await api.patch(`/sales-journey/${activeJourney._id}/location`, {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        } catch (err) {
          console.error("Location update failed", err);
          setLocationStatus("error");
        }
      },
      (err) => {
        console.error("Geolocation error", err);
        setLocationStatus("error");
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [journeys]);

  // Handle form change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (name === "requirementOption") {
      setSelectedRequirement(value);
    }
  };

  // Products handlers
  const handleProductChange = (index, value) => {
    const newProducts = Array.isArray(form.products) ? [...form.products] : [];
    newProducts[index] = value;
    setForm({ ...form, products: newProducts });
  };

  const addProduct = () => {
    const newProducts = Array.isArray(form.products) ? [...form.products, ""] : [""];
    setForm({ ...form, products: newProducts });
  };

  const removeProduct = (index) => {
    const newProducts = Array.isArray(form.products) ? [...form.products] : [];
    newProducts.splice(index, 1);
    setForm({ ...form, products: newProducts.length ? newProducts : [""] });
  };

  // Create new sales journey
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    setMessage("");

    try {
      await api.post("/sales-journey", form);
      setMessage("Journey created successfully!");
      setForm({
        companyName: "",
        gstNo: "",
        clientName: "",
        clientEmail: "",
        clientPhone: "",
        location: "",
        requirementOption: "",
        requirements: "",
        products: [""],
      });
      setSelectedRequirement("");
      setTimeout(() => setMessage(""), 3000);
      fetchJourneys();
      fetchStats();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error creating journey");
    } finally {
      setIsCreating(false);
    }
  };

  // NEW: Load today's attendance from localStorage (no geolocation)
  useEffect(() => {
    const todayStr = new Date().toDateString();
    const key = user?._id ? `attendance:today:${user._id}` : "attendance:today";
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved?.date === todayStr && saved?.markedAt) {
        setTodayAttendance({ marked: true, markedAt: saved.markedAt });
      } else {
        setTodayAttendance({ marked: false, markedAt: null });
      }
    } catch {
      setTodayAttendance({ marked: false, markedAt: null });
    }
  }, [user]);

  // NEW: Mark today's attendance (stores only time in localStorage)
  const markTodayAttendance = () => {
    setMarkingToday(true);
    const nowIso = new Date().toISOString();
    const todayStr = new Date().toDateString();
    const key = user?._id ? `attendance:today:${user._id}` : "attendance:today";
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          date: todayStr,
          markedAt: nowIso,
        })
      );
      setTodayAttendance({ marked: true, markedAt: nowIso });
    } finally {
      setMarkingToday(false);
    }
  };

  // Filter journeys based on active tab
  const filteredJourneys = journeys.filter((journey) => {
    if (activeTab === "active") return !journey.meetClosed;
    if (activeTab === "completed") return journey.meetClosed;
    if (activeTab === "monthly completed") return journey.meetClosed;
    return true;
  });

  // Sidebar + hero layout
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30">
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        w-72 bg-gradient-to-b from-white via-blue-50/50 to-purple-50/50 
        backdrop-blur-xl border-r border-gray-200/50 shadow-2xl 
        flex flex-col py-6 px-4 fixed h-full z-50 
        transition-transform duration-300 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Close button for mobile */}
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Logo */}
        <div className="flex items-center gap-3 mb-10 px-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
            <HiUserGroup className="w-7 h-7 text-white" />
          </div>
          <div>
            <span className="text-2xl font-black text-gray-900 block">
              Sales Panel
            </span>

            <span className="text-xs text-gray-600 font-medium">
              {user?.name ? user.name : "User"}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col gap-2">
          {SIDEBAR_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => {
                setActiveMenu(opt.key);
                setMobileMenuOpen(false);
              }}
              className={`group flex items-center gap-3 px-4 py-3.5 rounded-2xl font-semibold text-base transition-all duration-300 ${
                activeMenu === opt.key
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30 scale-105"
                  : "text-gray-700 hover:bg-white hover:shadow-md hover:scale-105"
              }`}
            >
              <div className={`transition-transform duration-300 ${
                activeMenu === opt.key ? "" : "group-hover:scale-110"
              }`}>
                {opt.icon}
              </div>
              {opt.label}
            </button>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="mt-auto flex flex-col gap-3">
          {/* Location Status */}
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold shadow-md transition-all duration-300 ${
              locationStatus === "tracking"
                ? "bg-gradient-to-r from-green-50 to-green-100 text-green-700 border border-green-200"
                : locationStatus === "error"
                ? "bg-gradient-to-r from-red-50 to-red-100 text-red-700 border border-red-200"
                : "bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 border border-gray-200"
            }`}
          >
            <div className={`p-2 rounded-lg ${
              locationStatus === "tracking" ? "bg-green-200" : locationStatus === "error" ? "bg-red-200" : "bg-gray-200"
            }`}>
              <HiLocationMarker className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="text-xs opacity-75">Status</div>
              {locationStatus === "tracking"
                ? "Live Tracking"
                : locationStatus === "error"
                ? "Location Error"
                : "Location Idle"}
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/login");
            }}
            className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-red-50 to-red-100 text-red-700 rounded-2xl hover:from-red-100 hover:to-red-200 transition-all duration-300 font-semibold shadow-md hover:shadow-lg hover:scale-105"
          >
            <div className="p-2 bg-red-200 rounded-lg">
              <HiLogout className="w-5 h-5" />
            </div>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-72 p-4 sm:p-6 lg:p-8">
        {/* Mobile Header */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="lg:hidden fixed top-4 left-4 z-30 p-3 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Dashboard Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-4 mt-16 lg:mt-0">
          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-700 mb-2">
              {activeMenu === "dashboard"
                ? "Dashboard"
                : activeMenu === "create"
                ? "Create New Sale"
                : "All Sales & Journeys"}
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">
              {activeMenu === "dashboard"
                ? "Your sales summary and performance"
                : activeMenu === "create"
                ? "Create a new sales journey"
                : "Manage your sales journeys and client meetings"}
            </p>
          </div>

          {/* Right-side header widgets */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Today's Attendance */}
            <div className="flex items-center gap-3 bg-white backdrop-blur-xl border border-gray-200 shadow-lg rounded-2xl px-4 py-3 hover:shadow-xl transition-all duration-300">
              <div className={`p-2 rounded-xl ${
                todayAttendance.marked ? "bg-green-100" : "bg-gray-100"
              }`}>
                {todayAttendance.marked ? (
                  <HiCheckCircle className="w-6 h-6 text-green-600" />
                ) : (
                  <HiXCircle className="w-6 h-6 text-gray-500" />
                )}
              </div>
              <div className="leading-tight">
                <div className="text-xs text-gray-500 font-medium">Today's Attendance</div>
                <div className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  {todayAttendance.marked ? (
                    <span className="text-green-600">
                      {new Date(todayAttendance.markedAt).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                  ) : (
                    <button
                      onClick={markTodayAttendance}
                      disabled={markingToday}
                      className="px-3 py-1.5 mt-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg text-xs font-semibold hover:from-green-600 hover:to-green-700 disabled:opacity-50 shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      {markingToday ? "Marking..." : "Mark now"}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Monthly Target */}
            <div className="flex items-center gap-3 bg-white backdrop-blur-xl border border-gray-200 shadow-lg rounded-2xl px-4 py-3 hover:shadow-xl transition-all duration-300">
              <div className="p-2 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl">
                <HiClipboardList className="w-6 h-6 text-blue-600" />
              </div>
              <div className="leading-tight">
                <div className="text-xs text-gray-500 font-medium">Monthly Target</div>
                <div className="text-sm font-bold text-gray-800">
                  <span className="text-blue-600">{stats.monthlyTargetCompleted}</span>/{MONTHLY_TARGET}
                  <span className="text-xs text-gray-500 ml-2 hidden sm:inline">
                    Weekly: {stats.weeklyTargetCompleted}/{WEEKLY_TARGET}
                  </span>
                </div>
              </div>
            </div>

            {/* User Profile */}
            {user && (
              <div className="flex items-center gap-3 bg-white border border-gray-200 shadow-lg rounded-2xl px-4 py-3 hover:shadow-xl transition-all duration-300">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-lg font-semibold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="block">
                  <div className="font-bold text-gray-900 text-sm">{user.name}</div>
                  <div className="text-xs text-gray-500">{user.phone}</div>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Dashboard View */}
        {activeMenu === "dashboard" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <GlassCard
                title="Total Clients"
                value={stats.totalClients}
                gradient={GLASS_GRADIENTS[0]}
                icon={<HiOfficeBuilding className="w-8 h-8" />}
                color="#FF6B6B"
              />
              <GlassCard
                title="My Visits"
                value={stats.totalVisits}
                gradient={GLASS_GRADIENTS[2]}
                icon={<HiCheckCircle className="w-8 h-8" />}
                color="#4D96FF"
              />
              <GlassCard
                title="My Revenue"
                value={`₹${stats.myRevenue.toLocaleString("en-IN")}`}
                gradient={GLASS_GRADIENTS[1]}
                icon={<HiCurrencyRupee className="w-8 h-8" />}
                color="#6BCB77"
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Journey Status Chart */}
              <motion.div
                className="bg-white backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-200/20 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-purple-200/20 rounded-full blur-3xl"></div>
                
                <div className="relative z-10 mb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl shadow-md">
                      <HiChartPie className="text-blue-600 w-7 h-7" />
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Journey Status</h2>
                      <p className="text-sm text-gray-500">Active vs Completed</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                  {/* Pie Chart */}
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        {stats?.journeyStatusPie && stats.journeyStatusPie.length > 0 ? (
                          <>
                            <Pie
                              data={stats.journeyStatusPie}
                              dataKey="value"
                              nameKey="name"
                              outerRadius={85}
                              innerRadius={45}
                              label={({ name, percent }) =>
                                `${(percent * 100).toFixed(0)}%`
                              }
                              labelLine={false}
                              startAngle={90}
                              endAngle={-270}
                              animationDuration={1000}
                            >
                              {stats.journeyStatusPie.map((entry, index) => (
                                <Cell
                                  key={index}
                                  fill={index === 0 ? "#4D96FF" : "#6BCB77"}
                                  stroke="#fff"
                                  strokeWidth={4}
                                />
                              ))}
                            </Pie>
                            <Tooltip />
                          </>
                        ) : (
                          <text
                            x="50%"
                            y="50%"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="text-gray-400 text-sm"
                          >
                            No data available
                          </text>
                        )}
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Stats Cards */}
                  <div className="flex flex-col justify-center gap-3">
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-2xl border border-blue-200 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md">
                          <HiClipboardList className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 font-medium">Active Journeys</p>
                          <p className="text-2xl font-black text-blue-600">{stats.activeJourneys}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-2xl border border-green-200 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-md">
                          <HiCheckCircle className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 font-medium">Completed</p>
                          <p className="text-2xl font-black text-green-600">{stats.completedJourneys}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-2xl border border-purple-200 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-md">
                          <HiViewGrid className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 font-medium">Total Journeys</p>
                          <p className="text-2xl font-black text-purple-600">{stats.totalClients}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Visits Trend */}
              <motion.div
                className="bg-white backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xl hover:shadow-2xl transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-2xl shadow-md">
                    <svg className="w-7 h-7 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Visits Trend</h2>
                    <p className="text-sm text-gray-500">Monthly visits</p>
                  </div>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.visitsTrend}>
                      <defs>
                        <linearGradient
                          id="visitsGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#4D96FF"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#4D96FF"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="visits"
                        stroke="#4D96FF"
                        fill="url(#visitsGradient)"
                        strokeWidth={3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Create Sale Form */}
        {activeMenu === "create" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xl max-w-4xl mx-auto"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl">
                <HiPlus className="w-7 h-7 text-blue-600" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Create New Sale</h1>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
            >
              {/* Company Name */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <HiOfficeBuilding className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="companyName"
                  placeholder="Company Name"
                  value={form.companyName}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 placeholder-gray-400 hover:border-gray-300"
                  required
                />
              </div>

              {/* Client Phone */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <HiPhone className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="clientPhone"
                  placeholder="Client Phone"
                  value={form.clientPhone}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 placeholder-gray-400 hover:border-gray-300"
                  required
                />
              </div>

              {/* GST No */}
              <div className="relative md:col-span-2">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <HiIdentification className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="gstNo"
                  placeholder="GST Number"
                  value={form.gstNo}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 placeholder-gray-400 hover:border-gray-300"
                  required
                />
              </div>

              {/* Client Name */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <HiUser className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="clientName"
                  placeholder="Client Name"
                  value={form.clientName}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 placeholder-gray-400 hover:border-gray-300"
                  required
                />
              </div>

              {/* Client Email */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <HiMail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  name="clientEmail"
                  placeholder="Client Email"
                  value={form.clientEmail}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 placeholder-gray-400 hover:border-gray-300"
                  required
                />
              </div>

              {/* Location */}
              <div className="relative md:col-span-2">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <HiLocationMarker className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="location"
                  placeholder="Location Address"
                  value={form.location}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 placeholder-gray-400 hover:border-gray-300"
                  required
                />
              </div>

              {/* Requirement Option */}
              <div className="relative md:col-span-2">
                <select
                  name="requirementOption"
                  value={form.requirementOption}
                  onChange={handleChange}
                  className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 hover:border-gray-300 appearance-none"
                  required
                >
                  <option value="">Select Requirement Option</option>
                  <option value="Web Development">Web Development</option>
                  <option value="App Development">App Development</option>
                  <option value="IoT">IoT</option>
                  <option value="UI/UX">UI/UX</option>
                  <option value="AI/ML">AI/ML</option>
                  <option value="ERP & CRM Systems">ERP & CRM Systems</option>
                  <option value="Custom Software Development">Custom Software Development</option>
                  <option value="MVP to Product">MVP to Product</option>
                </select>
              </div>

              {/* Budget Range Display */}
              {/* {selectedRequirement && REQUIREMENT_PRICE_RANGES[selectedRequirement] && (
                <div className="md:col-span-2 p-4 bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-200 rounded-2xl text-sm flex items-center gap-3">
                  <div className="p-2 bg-blue-200 rounded-lg">
                    <HiCurrencyRupee className="w-5 h-5 text-blue-700" />
                  </div>
                  <span className="font-semibold text-blue-900">
                    Budget Range: ₹
                    {REQUIREMENT_PRICE_RANGES[selectedRequirement].min.toLocaleString("en-IN")}
                    {" "} – ₹
                    {REQUIREMENT_PRICE_RANGES[selectedRequirement].max.toLocaleString("en-IN")}
                  </span>
                </div>
              )} */}

              {/* Products Section (dynamic) */}
              <div className="relative md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Products
                </label>
                <div className="space-y-2">
                  {Array.isArray(form.products) && form.products.map((p, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder={`Product ${idx + 1}`}
                        value={p}
                        onChange={(e) => handleProductChange(idx, e.target.value)}
                        className="flex-1 px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 placeholder-gray-400 hover:border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={() => removeProduct(idx)}
                        className="px-3 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition"
                        title="Remove product"
                      >
                        -
                      </button>
                    </div>
                  ))}

                  <div>
                    <button
                      type="button"
                      onClick={addProduct}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-semibold hover:shadow-lg transition"
                    >
                      <HiPlus className="w-4 h-4" /> Add Product
                    </button>
                  </div>
                </div>
              </div>

              {/* Requirements */}
              <div className="relative md:col-span-2">
                <div className="absolute top-4 left-4 flex items-center pointer-events-none">
                  <HiClipboardList className="h-5 w-5 text-gray-400" />
                </div>
                <textarea
                  name="requirements"
                  placeholder="Client Requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  rows={4}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 resize-none text-gray-900 placeholder-gray-400 hover:border-gray-300"
                  required
                />
              </div>

              {/* Submit Button */}
              <div className="md:col-span-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isCreating}
                  className="w-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white py-4 px-6 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl"
                >
                  {isCreating ? (
                    <>
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <HiPlus className="w-6 h-6" />
                      <span>Create Sale Journey</span>
                    </>
                  )}
                </motion.button>
              </div>
            </form>

            {/* Success/Error Message */}
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-6 p-4 rounded-2xl text-sm font-medium flex items-center gap-3 ${
                  message.includes("Error")
                    ? "bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-200 text-red-700"
                    : "bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-200 text-green-700"
                }`}
              >
                {message.includes("Error") ? (
                  <HiXCircle className="w-5 h-5" />
                ) : (
                  <HiCheckCircle className="w-5 h-5" />
                )}
                {message}
              </motion.div>
            )}
          </motion.div>
        )}

        {/* All Sales View */}
        {activeMenu === "allsales" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white backdrop-blur-xl p-4 sm:p-6 lg:p-8 rounded-3xl border border-gray-200 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-2xl">
                <HiClipboardList2 className="w-7 h-7 text-indigo-600" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">All Sales & Journeys</h2>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap border-b-2 border-gray-200 mb-6 gap-2 sm:gap-0">
              {["active", "completed", "monthly completed"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 min-w-[120px] px-4 sm:px-6 py-3 sm:py-4 text-sm sm:text-base font-bold transition-all duration-300 rounded-t-2xl ${
                    activeTab === tab
                      ? "text-white bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg -mb-0.5"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  <span className="hidden sm:inline">
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </span>
                  <span className="sm:hidden">
                    {tab === "active" ? "Active" : tab === "completed" ? "Done" : "Monthly"}
                  </span>
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs font-bold ${
                    activeTab === tab
                      ? "bg-white/20 text-white"
                      : "bg-gray-200 text-gray-600"
                  }`}>
                    {tab === "all"
                      ? journeys.length
                      : tab === "active"
                      ? journeys.filter((j) => !j.meetClosed).length
                      : tab === "completed"
                      ? journeys.filter((j) => j.meetClosed).length
                      : journeys.filter((j) => j.meetClosed).length}
                  </span>
                </button>
              ))}
            </div>

            {/* Content */}
            {activeTab === "monthly completed" ? (
              <MonthlyCompletedCalendar
                journeys={filteredJourneys}
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:gap-6">
                {filteredJourneys.length === 0 ? (
                  <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-blue-50 rounded-3xl border-2 border-dashed border-gray-300">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <HiOfficeBuilding className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">
                      No journeys found
                    </h3>
                    <p className="text-gray-500 mb-6">
                      Create your first sales journey to get started
                    </p>
                    <button
                      onClick={() => setActiveMenu("create")}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:shadow-xl transition-all duration-300 inline-flex items-center gap-2"
                    >
                      <HiPlus className="w-5 h-5" />
                      Create New Journey
                    </button>
                  </div>
                ) : (
                  filteredJourneys.map((journey, index) => (
                    <JourneyCard
                      key={journey._id}
                      journey={journey}
                      index={index}
                      onUpdate={(updatedJourney) => {
                        if (updatedJourney) {
                          setJourneys((prev) =>
                            prev.map((j) =>
                              j._id === updatedJourney._id ? { ...j, ...updatedJourney } : j
                            )
                          );
                        } else {
                          fetchJourneys();
                          fetchStats();
                        }
                      }}
                    />
                  ))
                )}
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
};

// GlassCard component (from Admin Dashboard)
function GlassCard({ title, value, gradient, icon, color, subtitle }) {
  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -5 }}
      whileTap={{ scale: 0.98 }}
      className={`bg-gradient-to-r ${gradient} backdrop-blur-sm text-gray-900 p-6 rounded-3xl border border-white/30 shadow-xl flex flex-col relative overflow-hidden group`}
      style={{ backdropFilter: "blur(10px)" }}
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute inset-0 bg-white/10 rounded-3xl"></div>
      </div>
      <div
        className="absolute -inset-1 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-300"
        style={{ color }}
      ></div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold opacity-90">{title}</h3>
          <div className="p-2 rounded-full bg-white/30">{icon}</div>
        </div>
        <p className="text-4xl lg:text-5xl font-bold">{value}</p>
        {subtitle && (
          <p className="mt-2 text-sm font-medium text-gray-700 opacity-80">
            {subtitle}
          </p>
        )}
        <div className="w-16 h-1 bg-gradient-to-r from-current to-transparent mt-2 opacity-60"></div>
      </div>
    </motion.div>
  );
}

const JourneyCard = ({ journey, index, onUpdate }) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [showQuote, setShowQuote] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showVisitClient, setShowVisitClient] = useState(false);
  const [startLocation, setStartLocation] = useState("");
  const [destination, setDestination] = useState(journey.location || "");
  const [route, setRoute] = useState(null);
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
  const [isMarkingAttendance, setIsMarkingAttendance] = useState(false);
  const [showSendQuote, setShowSendQuote] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);
  const [showFeedbackView, setShowFeedbackView] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackData, setFeedbackData] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const modalRef = useRef(null);

  const markAttendance = async () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setIsMarkingAttendance(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await api.patch(
            `/sales-journey/${journey._id}/attendance`,
            {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            }
          );
          // Optimistically update the UI
          onUpdate({
            ...journey,
            attendanceMarked: true,
            attendanceMarkedAt: new Date().toISOString(),
            attendanceLocation: {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              address: res.data?.address || "Reload to see location",
              markedAt: new Date().toISOString(),
            },
          });
        } catch (err) {
          alert("Failed to mark attendance.");
          onUpdate(); // fallback to full refresh
        } finally {
          setIsMarkingAttendance(false);
        }
      },
      () => {
        alert("Could not get your location. Please allow location access.");
        setIsMarkingAttendance(false);
      }
    );
  };

  const closeMeet = async () => {
    await api.patch(`/sales-journey/${journey._id}/close`);
    onUpdate();
  };

  const handleGenerateQuote = async () => {
    setIsGenerating(true);

    try {
      const response = await api.post(`/sales-journey/${journey._id}/generate-quote`);
      onUpdate();
      alert(response.data.message || "Quote emailed successfully.");
    } catch (err) {
      console.error("Quote generation failed", err);
      alert(err.response?.data?.message || "Failed to send quote email. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const calculateRoute = async () => {
    if (!startLocation || !destination) {
      alert("Please enter both starting location and destination");
      return;
    }

    setIsCalculatingRoute(true);

    try {
      const [startResponse, destResponse] = await Promise.all([
        fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            startLocation
          )}`
        ),
        fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            destination
          )}`
        ),
      ]);

      const [startData, destData] = await Promise.all([
        startResponse.json(),
        destResponse.json(),
      ]);

      if (startData && startData.length > 0 && destData && destData.length > 0) {
        const startCoords = {
          lat: parseFloat(startData[0].lat),
          lng: parseFloat(startData[0].lon),
          address: startData[0].display_name,
        };

        const destCoords = {
          lat: parseFloat(destData[0].lat),
          lng: parseFloat(destData[0].lon),
          address: destData[0].display_name,
        };

        setRoute({
          start: startCoords,
          end: destCoords,
        });

        try {
          await api.patch(`/sales-journey/${journey._id}/route`, {
            start: startCoords,
            end: destCoords,
            calculatedAt: new Date().toISOString(),
          });
        } catch {
          console.log("Route saving optional - backend might not be implemented");
        }
      } else {
        if (!startData || startData.length === 0) {
          alert("Could not find the starting location. Please try a more specific address.");
        } else {
          alert("Could not find the destination address. Please try a more specific address.");
        }
      }
    } catch (error) {
      console.error("Error calculating route:", error);
      alert("Error calculating route. Please try again.");
    } finally {
      setIsCalculatingRoute(false);
    }
  };

  return (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05 }}
    className="bg-white shadow-md border border-gray-200 p-6 rounded-2xl hover:shadow-lg transition-all duration-200"
  >
    <div className="flex flex-col lg:flex-row lg:justify-between gap-8">
      
      {/* LEFT SECTION */}
      <div className="flex-1">
        
        {/* Company Header */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-xl font-bold text-white shadow-md">
            {journey.companyName?.charAt(0) || "C"}
          </div>

          <div>
            <h3 className="text-2xl font-semibold text-gray-900">
              {journey.companyName}
            </h3>

            {/* Contact Row */}
            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-600">
              <div className="flex items-center gap-1"><HiUser className="w-4 h-4" /> {journey.clientName}</div>
              <div className="flex items-center gap-1"><HiMail className="w-4 h-4" /> {journey.clientEmail}</div>
              <div className="flex items-center gap-1"><HiPhone className="w-4 h-4" /> {journey.clientPhone}</div>
              <div className="flex items-center gap-1"><HiLocationMarker className="w-4 h-4" /> {journey.location}</div>
            </div>
          </div>
        </div>

        {/* Requirement Box */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4">
          <p className="text-sm text-gray-800">
            <span className="font-medium">Requirements:</span>{" "}
            {journey.requirementOption}
          </p>
        </div>

        {/* Brief Requirement */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4">
          <p className="text-sm text-gray-800">
            <span className="font-medium">Brief Requirements:</span>{" "}
            {journey.requirements}
          </p>
        </div>

        {/* Budget Section */}
        {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <p className="text-sm text-gray-800">
              <span className="font-medium">Requirement Budget Range:</span>{" "}
              <span className="text-blue-700 font-semibold">
                {journey.requirementPriceRange
                  ? `₹${journey.requirementPriceRange.min?.toLocaleString("en-IN") || 0} - ₹${journey.requirementPriceRange.max?.toLocaleString("en-IN") || 0}`
                  : journey.requirementPrice
                  ? `₹${journey.requirementPrice.toLocaleString("en-IN")}`
                  : "N/A"}
              </span>
            </p>
          </div>
        </div> */}

        <div className="bg-gradient-to-br from-gray-50 to-gray-100 mb-4 border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <HiCube className="w-4 h-4 text-gray-600" />
            <p className="text-sm font-semibold text-gray-800">
              Products
            </p>
          </div>
          
          <div className="text-sm">
            {Array.isArray(journey.products) && journey.products.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {journey.products.map((prod, i) => (
                  <div 
                    key={i} 
                    className="bg-white rounded-lg px-3 py-2 border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all duration-200 flex items-center gap-2"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0"></div>
                    <span className="text-gray-700 truncate">{prod || "-"}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-gray-400 bg-white rounded-lg border border-dashed border-gray-300">
                <HiInbox className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <span className="text-sm">No products added</span>
              </div>
            )}
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap gap-2 mb-6">

          {/* Attendance */}
          <div
            className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${journey.attendanceMarked ? "bg-green-50 text-green-700 border-green-200" : "bg-gray-50 text-gray-700 border-gray-300"}`}
          >
            {journey.attendanceMarked ? <HiCheckCircle className="w-4 h-4" /> : <HiXCircle className="w-4 h-4" />}
            {journey.attendanceMarked ? "Visited" : "Not Visited"}
          </div>

          {/* Meeting */}
          <div
            className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${
              journey.meetClosed
                ? "bg-blue-50 text-blue-700 border-blue-200"
                : "bg-gray-50 text-gray-700 border-gray-300"
            }`}
          >
            {journey.meetClosed ? <HiCheckCircle className="w-4 h-4" /> : <HiXCircle className="w-4 h-4" />}
            {journey.meetClosed ? "Meeting Finished" : "Meeting"}
          </div>

          {/* WhatsApp */}
          {journey.clientPhone && (
            <a
              href={`https://wa.me/${journey.clientPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
            >
              <FaWhatsapp className="w-4 h-4" />
              WhatsApp
            </a>
          )}

          {/* Call */}
          {journey.clientPhone && (
            <button
              onClick={() => setShowCallModal(true)}
              className="flex items-center cursor-pointer gap-1 px-3 py-1 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200 hover:bg-yellow-100"
            >
              <HiPhone className="w-4 h-4" />
              Call
            </button>
          )}

          {/* Send Quote */}
          <button
            onClick={() => setShowSendQuote(true)}
            className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
          >
            <IndianRupeeIcon className="w-4 h-4" />
            Send Quote
          </button>

          {/* Feedback */}
            <div className="relative inline-block">
  {/* Feedback Button */}
  {journey.feedback && (
    <button
      onClick={async () => {
        try {
          setFeedbackLoading(true);
          const res = await api.get(`/sales-journey/${journey._id}`);
          setFeedbackData(res.data.journey || res.data);
          setShowFeedbackView(true);
        } catch (err) {
          console.error("Failed to load feedback details", err);
          alert(err.response?.data?.message || "Failed to load feedback details");
        } finally {
          setFeedbackLoading(false);
        }
      }}
      className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200"
    >
      <HiChat className="w-4 h-4" />
      {feedbackLoading ? "Loading..." : "Feedback"}
    </button>
  )}

  {/* Toast-style Feedback View - Mobile Responsive */}
  {showFeedbackView && (
    <>
      {/* Backdrop for mobile */}
      <div 
        className="fixed inset-0 bg-black/20 z-40 md:hidden"
        onClick={() => setShowFeedbackView(false)}
      />
      
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.15 }}
        className=
          "absolute z-50 bottom-12 right-1 translate-x-1/2 sm:right-0 sm:translate-x-0 w-80 max-w-[90vw] bg-white shadow-2xl border border-gray-200 rounded-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex justify-between items-start p-4 pb-3 border-b border-gray-100 flex-shrink-0">
          <h4 className="text-sm font-semibold text-gray-900">
            Feedback & Requirements
          </h4>
          <button
            onClick={() => setShowFeedbackView(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors -mt-1 -mr-1 p-1 rounded-lg hover:bg-gray-100"
          >
            <HiX className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          {/* Final Requirements */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <HiDocumentText className="w-4 h-4 text-blue-500 flex-shrink-0" />
              <p className="text-xs font-medium text-gray-700">Final Requirements</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-lg text-sm text-gray-700 whitespace-pre-wrap leading-relaxed break-words">
              {feedbackData?.finalRequirements || "No final requirements recorded."}
            </div>
          </div>

          {/* Additional Feedback */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <HiChatAlt2 className="w-4 h-4 text-purple-500 flex-shrink-0" />
              <p className="text-xs font-medium text-gray-700">Additional Feedback</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 rounded-lg text-sm text-gray-700 whitespace-pre-wrap leading-relaxed break-words">
              {feedbackData?.feedback || "No feedback recorded."}
            </div>
          </div>
        </div>

        {/* Arrow pointing down to button (optional) */}
        <div className="absolute -bottom-2 right-4 md:hidden">
          <div className="w-4 h-4 bg-white border-r border-b border-gray-200 transform rotate-45"></div>
        </div>
      </motion.div>
    </>
  )}
</div>
        </div>

        {/* Attendance Info */}
        {isMarkingAttendance ? (
          <div className="mt-2 text-xs text-blue-600 flex items-center gap-2">
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Updating location & time...
          </div>
        ) : (
          journey.attendanceMarked &&
          journey.attendanceMarkedAt && (
            <div className="mt-2 text-xs text-gray-600 flex flex-wrap items-center gap-2">
              <HiLocationMarker className="w-4 h-4 text-green-600" />
              <span>
                Marked at: {new Date(journey.attendanceMarkedAt).toLocaleString()}
              </span>
              {journey.attendanceLocation && (
                <span> | Location: {journey.attendanceLocation.address || "Unknown"}</span>
              )}
            </div>
          )
        )}

      </div>

      {/* RIGHT ACTION BUTTONS */}
      <div className="flex flex-col gap-3 min-w-[180px]">

        {!journey.attendanceMarked && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setShowVisitClient(true);
              setTimeout(() => {
                modalRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              }, 100); // slight delay so modal appears in DOM
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 transition"
          >
            Visit Client
          </motion.button>
        )}

        {journey.attendanceMarked && !journey.meetClosed && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={closeMeet}
            className="px-4 py-2 bg-yellow-600 text-white rounded-xl shadow hover:bg-yellow-700 transition"
          >
            Close Meet
          </motion.button>
        )}

        {journey.meetClosed && !journey.feedback && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowFeedback(true)}
            className="px-4 py-2 bg-purple-600 text-white rounded-xl shadow hover:bg-purple-700 transition"
          >
            Add Feedback
          </motion.button>
        )}
        
        {/* Delete Journey (opens confirmation modal) */}
        <div className="relative inline-block">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowDeleteModal(true)}
            className="px-4 py-2 bg-red-600 text-white w-full rounded-xl shadow hover:bg-red-700 transition"
          >
            Delete
          </motion.button>

          {/* Toast appears here */}
          {showDeleteModal && (
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="absolute z-50 bottom-12 right-1/2 translate-x-1/2 sm:right-0 sm:translate-x-0 w-80 max-w-[90vw] bg-white shadow-2xl border border-gray-200 rounded-2xl overflow-hidden"
            >
              <div className="bg-white border border-gray-200 shadow-xl rounded-xl p-4 flex gap-3">
                <HiXCircle className="w-6 h-6 text-red-500 mt-1" />

                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 text-sm">
                    Delete Journey?
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">
                    This action cannot be undone.
                  </p>

                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      onClick={() => setShowDeleteModal(false)}
                      className="px-2 py-1 text-xs bg-gray-200 rounded-lg hover:bg-gray-300"
                      disabled={deleting}
                    >
                      Cancel
                    </button>

                    <button
                      onClick={async () => {
                        setDeleting(true);
                        try {
                          await api.delete(`/sales-journey/${journey._id}`);
                          setShowDeleteModal(false);
                          onUpdate();
                          alert("Journey deleted successfully");
                        } catch (err) {
                          console.error("Failed to delete journey", err);
                          alert(err.response?.data?.message || "Failed to delete journey. Please try again.");
                        } finally {
                          setDeleting(false);
                        }
                      }}
                      className="px-2 py-1 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-60"
                      disabled={deleting}
                    >
                      {deleting ? "..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>

    {/* MODALS */}
    {showVisitClient && (
      <div ref={modalRef} className="mt-6">
        <VisitClientInline
          journey={journey}
          startLocation={startLocation}
          destination={destination}
          route={route}
          isCalculatingRoute={isCalculatingRoute}
          onSetStartLocation={setStartLocation}
          onSetDestination={setDestination}
          onCalculateRoute={calculateRoute}
          onClose={() => {
            setShowVisitClient(false);
            setStartLocation("");
            setDestination(journey.location || "");
            setRoute(null);
          }}
          onConfirmVisit={markAttendance}
          isMarkingAttendance={isMarkingAttendance}
        />
      </div>
    )}

    {showFeedback && (
      <FeedbackForm journey={journey} onClose={() => setShowFeedback(false)} onUpdate={onUpdate} />
    )}

    {showQuote && (
      <QuoteForm journey={journey} onClose={() => setShowQuote(false)} onUpdate={onUpdate} />
    )}

    {showSendQuote && (
      <SendQuoteModal
        journey={journey}
        onClose={() => setShowSendQuote(false)}
        onSent={(updatedJourney) => {
          setShowSendQuote(false);
          updatedJourney ? onUpdate(updatedJourney) : onUpdate();
        }}
      />
    )}

    {showCallModal && (
            <CallModal
              journey={journey}
              onClose={() => setShowCallModal(false)}
              onSaved={(updatedJourney) => {
                setShowCallModal(false);
                if (updatedJourney) onUpdate(updatedJourney);
                else onUpdate();
              }}
            />
          )}      
  </motion.div>
);

};

// Inline Visit Client Map Section
const VisitClientInline = ({
  journey,
  startLocation,
  destination,
  route,
  isCalculatingRoute,
  onSetStartLocation,
  onSetDestination,
  onCalculateRoute,
  onClose,
  onConfirmVisit,
  isMarkingAttendance,
}) => {
  const [map, setMap] = useState(null);
  const [mapCenter] = useState([19.7515, 75.7139]);
  const [routingLoaded, setRoutingLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    import("leaflet-routing-machine").then(() => {
      if (isMounted) setRoutingLoaded(true);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (map && route) {
      const bounds = L.latLngBounds([
        [route.start.lat, route.start.lng],
        [route.end.lat, route.end.lng],
      ]);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, route]);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <HiMap className="w-5 h-5 text-blue-500" />
          Visit Client - {journey.companyName}
        </h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-xl"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Starting Location
          </label>
          <input
            type="text"
            value={startLocation}
            onChange={(e) => onSetStartLocation(e.target.value)}
            placeholder="Enter your starting address"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Client Destination
          </label>
          <input
            type="text"
            value={destination}
            onChange={(e) => onSetDestination(e.target.value)}
            placeholder="Enter client address"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <button
        onClick={onCalculateRoute}
        disabled={!startLocation || !destination || isCalculatingRoute}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isCalculatingRoute ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Calculating Route...</span>
          </>
        ) : (
          <>
            <HiMap className="w-4 h-4" />
            <span>Calculate Route</span>
          </>
        )}
      </button>

      {route && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-700">
            <strong>Route calculated successfully!</strong>
          </p>
          <p className="text-xs text-green-600 mt-1">From: {route.start.address}</p>
          <p className="text-xs text-green-600">To: {route.end.address}</p>
        </div>
      )}

      {/* Map */}
      <div className="w-full mt-4" style={{ minHeight: 400 }}>
        <MapContainer
          center={mapCenter}
          zoom={5}
          style={{
            height: "400px",
            width: "100%",
          }}
          zoomControl={true}
          whenCreated={setMap}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {route?.start && (
            <Marker position={[route.start.lat, route.start.lng]}>
              <Popup>
                <div className="text-center">
                  <strong>Starting Location</strong>
                  <br />
                  {route.start.address}
                  <br />
                  {route.start.lat.toFixed(6)}, {route.start.lng.toFixed(6)}
                </div>
              </Popup>
            </Marker>
          )}

          {route?.end && (
            <Marker position={[route.end.lat, route.end.lng]}>
              <Popup>
                <div className="text-center">
                  <strong>Client Location</strong>
                  <br />
                  {journey.companyName}
                  <br />
                  {route.end.address}
                </div>
              </Popup>
            </Marker>
          )}

          {route && <RoutingControl start={route.start} end={route.end} />}
        </MapContainer>
      </div>

      <div className="flex justify-end gap-3 mt-4">
        <button
          onClick={onClose}
          className="px-6 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            onConfirmVisit();
            onClose();
          }}
          disabled={!route || isMarkingAttendance}
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isMarkingAttendance ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Marking Attendance...</span>
            </>
          ) : (
            "Confirm Visit"
          )}
        </button>
      </div>
    </div>
  );
};

const FeedbackForm = ({ journey, onClose, onUpdate }) => {
  const [form, setForm] = useState({
    clientName: journey.clientName || "",
    finalRequirements: journey.finalRequirements || "",
    feedback: journey.feedback || "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await api.patch(`/sales-journey/${journey._id}/feedback`, form);
      onUpdate();
      onClose();
    } catch (err) {
      console.error("Feedback submission failed", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200"
    >
      <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <HiChat className="w-4 h-4 text-purple-500" />
        Add Feedback
      </h4>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <HiUser className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Client Name"
            value={form.clientName}
            onChange={(e) => setForm({ ...form, clientName: e.target.value })}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#203B8F] focus:border-transparent"
          />
        </div>

        <textarea
          placeholder="Final Requirements"
          value={form.finalRequirements}
          onChange={(e) =>
            setForm({ ...form, finalRequirements: e.target.value })
          }
          rows={2}
          className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#203B8F] focus:border-transparent resize-none"
        />

        <textarea
          placeholder="Feedback Notes"
          value={form.feedback}
          onChange={(e) => setForm({ ...form, feedback: e.target.value })}
          rows={3}
          className="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#203B8F] focus:border-transparent resize-none"
        />

        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit Feedback"}
          </motion.button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </motion.div>
  );
};

const QuoteForm = ({ journey, onClose, onUpdate }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateQuote = async () => {
    setIsGenerating(true);

    try {
      const response = await api.post(`/sales-journey/${journey._id}/generate-quote`);
      onUpdate();
      onClose();
      alert(response.data.message || "Quote emailed successfully.");
    } catch (err) {
      console.error("Quote generation failed", err);
      alert(err.response?.data?.message || "Failed to send quote email. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200"
    >
      <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <HiDocumentText className="w-4 h-4 text-orange-500" />
        Generate Quote
      </h4>

      <div className="mb-4">
        <p className="text-sm text-gray-600 mb-2">
          The quote will be emailed to the client and sales member.
        </p>
        <div className="bg-white p-3 rounded-lg border border-gray-200">
          <p className="text-sm font-medium">{journey.companyName}</p>
          <p className="text-xs text-gray-500">
            Based on requirements: {journey.requirements.substring(0, 60)}...
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerateQuote}
          disabled={isGenerating}
          className="flex-1 bg-orange-600 text-white py-2 px-4 rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Sending Quote on Email...</span>
            </>
          ) : (
            <>
              <HiMail className="w-4 h-4" />
              <span>Generate Quote</span>
            </>
          )}
        </motion.button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Cancel
        </button>
      </div>
    </motion.div>
  );
};

function CallModal({ journey, onClose, onSaved }) {
  const [activeTab, setActiveTab] = useState("talked");
  const [comment, setComment] = useState("");
  const [nextCallAt, setNextCallAt] = useState("");
  const [meetingStatus, setMeetingStatus] = useState("interested");
  const [meetingDetails, setMeetingDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [callLogs, setCallLogs] = useState(journey.callLogs || []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const payload = {
        type:
          activeTab === "talked"
            ? "talked"
            : activeTab === "not-talked"
            ? "not-talked"
            : "meeting",
        comment,
        nextCallAt: nextCallAt || null,
        meetingStatus: activeTab === "meeting" ? meetingStatus : null,
        meetingDetails: activeTab === "meeting" ? meetingDetails : null,
      };

      const res = await api.post(`/sales-journey/${journey._id}/call`, payload);
      onSaved(res.data.journey);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to save call log");
      onSaved(null);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLog = async (logId, updates) => {
    setLoading(true);
    try {
      const res = await api.patch(
        `/sales-journey/${journey._id}/call/${logId}`,
        updates
      );
      setCallLogs(res.data.journey.callLogs || []);
    } catch (err) {
      console.error(err);
      alert("Failed to update call log");
    } finally {
      setLoading(false);
    }
  };

  // delete call log
  const handleDeleteLog = async (logId) => {
    if (!confirm("Are you sure you want to delete this call log?")) return;

    setLoading(true);
    try {
      const res = await api.delete(`/sales-journey/${journey._id}/call/${logId}`);
      setCallLogs(res.data.journey.callLogs || []);
    } catch (err) {
      console.error(err);
      alert("Failed to delete call log");
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative z-10 w-full max-w-3xl bg-white rounded-3xl shadow-2xl border-2 border-gray-100 overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-lg flex-shrink-0">
              <HiPhone className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">
                {journey.companyName}
              </h3>
              <p className="text-sm text-gray-600 truncate">{journey.clientName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* CALL BUTTON */}
            {journey.clientPhone && (
              <button
                onClick={() => window.open(`tel:${journey.clientPhone}`)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-medium hover:from-green-600 hover:to-green-700 transition-all shadow-lg hover:shadow-xl hover:scale-105"
              >
                <HiPhone className="w-5 h-5" />
                <span className="hidden sm:inline">Call Now</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-2xl text-gray-500 hover:text-gray-700 hover:bg-white/50 transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body - Scrollable */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6">

          {/* Tabs */}
          <div className="flex flex-wrap gap-2">
            {["talked", "not-talked", "meeting"].map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`flex-1 min-w-[100px] px-4 sm:px-6 py-3 rounded-2xl text-sm font-medium transition-all shadow-md ${
                  activeTab === t
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg scale-105"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105"
                }`}
              >
                {t === "talked" ? "Talked" : t === "not-talked" ? "Not Talked" : "Meeting"}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="bg-gradient-to-br from-gray-50 to-blue-50 border-2 border-gray-200 rounded-3xl p-4 sm:p-6 space-y-5 shadow-lg">
            {activeTab === "talked" && (
              <>
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-2">
                    <HiCalendar className="w-5 h-5 text-blue-600" />
                    Next Call Reminder
                  </label>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      value={nextCallAt}
                      onChange={(e) => setNextCallAt(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Call Notes
                  </label>
                  <textarea
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full p-4 border-2 border-gray-300 rounded-2xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                    placeholder="What happened in the call..."
                  />
                </div>
              </>
            )}

            {activeTab === "not-talked" && (
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Notes
                </label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full p-4 border-2 border-gray-300 rounded-2xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                  placeholder="Why not reachable / notes..."
                />
              </div>
            )}

            {activeTab === "meeting" && (
              <>
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-3">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Meeting Outcome
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["interested", "warm", "cold"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setMeetingStatus(s)}
                        className={`flex-1 min-w-[80px] px-4 py-3 rounded-2xl text-sm font-medium shadow-md transition-all ${
                          meetingStatus === s
                            ? s === "interested"
                              ? "bg-gradient-to-r from-green-500 to-green-600 text-white"
                              : s === "warm"
                              ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-white"
                              : "bg-gradient-to-r from-gray-500 to-gray-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105"
                        }`}
                      >
                        {s === "interested" ? "Interested" : s === "warm" ? "Warm" : "Cold"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Meeting Details
                  </label>
                  <textarea
                    rows={3}
                    value={meetingDetails}
                    onChange={(e) => setMeetingDetails(e.target.value)}
                    className="w-full p-4 border-2 border-gray-300 rounded-2xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                    placeholder="Meeting discussion, action items..."
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-2">
                    <HiCalendar className="w-5 h-5 text-blue-600" />
                    Follow-up Reminder
                  </label>
                  <input
                    type="datetime-local"
                    value={nextCallAt}
                    onChange={(e) => setNextCallAt(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                    Additional Comments
                  </label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full p-4 border-2 border-gray-300 rounded-2xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                    placeholder="Any additional notes..."
                  />
                </div>
              </>
            )}
          </div>

          {/* Call Logs */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h4 className="text-lg font-semibold text-gray-900">Call History</h4>
              {callLogs.length > 0 && (
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                  {callLogs.length}
                </span>
              )}
            </div>

            {callLogs.length === 0 ? (
              <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-blue-50 rounded-3xl border-2 border-dashed border-gray-300">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-600">No call records yet</p>
                <p className="text-xs text-gray-500 mt-1">Save your first call log above</p>
              </div>
            ) : (
              <div className="space-y-3">
                {callLogs.map((log) => (
                  <div
                    key={log._id}
                    className="p-4 sm:p-5 border-2 border-gray-200 rounded-3xl bg-white shadow-lg hover:shadow-xl transition-all relative group"
                  >
                    {/* DELETE BUTTON */}
                    <button
                      onClick={() => handleDeleteLog(log._id)}
                      className="absolute right-3 top-3 p-2 rounded-xl text-red-500 hover:text-white hover:bg-red-500 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>

                    {/* Type Badge */}
                    <div className="flex items-start justify-between mb-3 pr-12">
                      <div
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-medium shadow-md ${
                          log.type === "talked"
                            ? "bg-gradient-to-r from-green-500 to-green-600 text-white"
                            : log.type === "not-talked"
                            ? "bg-gradient-to-r from-red-500 to-red-600 text-white"
                            : "bg-gradient-to-r from-blue-500 to-indigo-600 text-white"
                        }`}
                      >
                        {log.type === "talked" ? "Talked" : log.type === "not-talked" ? "Not Talked" : "Meeting"}
                      </div>
                    </div>

                    {/* Meeting Status */}
                    {log.meetingStatus && (
                      <div className="mb-3">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium ${
                            log.meetingStatus === "interested"
                              ? "bg-green-100 text-green-700"
                              : log.meetingStatus === "warm"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          Status: {log.meetingStatus.charAt(0).toUpperCase() + log.meetingStatus.slice(1)}
                        </span>
                      </div>
                    )}

                    {/* Meeting Details */}
                    {log.meetingDetails && (
                      <div className="mb-3 p-3 bg-blue-50 rounded-2xl border border-blue-200">
                        <p className="text-xs font-medium text-blue-900 mb-1">Meeting Details:</p>
                        <p className="text-sm text-gray-800">{log.meetingDetails}</p>
                      </div>
                    )}

                    {/* Call Notes */}
                    <div className="mb-3 p-3 bg-gray-50 rounded-2xl border border-gray-200">
                      <p className="text-xs font-medium text-gray-700 mb-1">Call Notes:</p>
                      <p className="text-sm text-gray-800 whitespace-pre-wrap">{log.comment}</p>
                    </div>

                    {/* Next Call */}
                    {log.nextCallAt && (
                      <div className="mb-3 flex items-center gap-2 text-xs text-gray-600 bg-purple-50 px-3 py-2 rounded-2xl border border-purple-200">
                        <HiCalendar className="w-4 h-4 text-purple-600" />
                        <span className="font-medium">Next Follow-up:</span>
                        <span>{new Date(log.nextCallAt).toLocaleString()}</span>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          const newComment = prompt("Edit comment", log.comment || "");
                          if (newComment !== null)
                            handleUpdateLog(log._id, { comment: newComment });
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-xl border-2 border-blue-200 hover:from-blue-100 hover:to-indigo-100 transition-all"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit Note
                      </button>

                      <button
                        onClick={() => {
                          const newNext = prompt(
                            "Set next call datetime (ISO)",
                            log.nextCallAt
                              ? new Date(log.nextCallAt).toISOString().slice(0, 16)
                              : ""
                          );
                          if (newNext !== null)
                            handleUpdateLog(log._id, { nextCallAt: newNext || null });
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 rounded-xl border-2 border-purple-200 hover:from-purple-100 hover:to-pink-100 transition-all"
                      >
                        <HiCalendar className="w-4 h-4" />
                        Set Reminder
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer - Fixed */}
        <div className="px-4 sm:px-6 py-4 border-t-2 border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50 flex flex-col sm:flex-row justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-2xl hover:bg-gray-100 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-2xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Saving...
              </span>
            ) : (
              "Save Call Log"
            )}
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}

// Add SendQuoteModal
function SendQuoteModal({ journey, onClose, onSent }) {
  const [finalBudget, setFinalBudget] = useState(journey.budget || journey.requirementPrice || "");
  const [paymentMode, setPaymentMode] = useState("one-time");
  const [installments, setInstallments] = useState(0);
  const [installmentSchedule, setInstallmentSchedule] = useState("");
  const [installmentAmounts, setInstallmentAmounts] = useState([]);
  const [installmentDates, setInstallmentDates] = useState([]); // NEW: Array for dates
  const [otherServices, setOtherServices] = useState([]);
  const [note, setNote] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [discountType, setDiscountType] = useState("percent");
  const [discountValue, setDiscountValue] = useState(0);

  // Offer fields
  const [offerTitle, setOfferTitle] = useState("");
  const [offerExpiry, setOfferExpiry] = useState("");

  const SERVICES = [
    "Annual Maintenance Charges (AMC)",
    "SEO",
    "Digital Marketing",
    "SSL Certificate",
    "Hosting",
    "Third-party Integration",
    "Corporate Email Setup",
  ];

  const calcDealAmount = () => {
    const budget = Number(finalBudget) || 0;
    const discount = Number(discountValue) || 0;
    let discounted = budget;

    if (discountType === "percent") {
      discounted = budget * (1 - discount / 100);
    } else if (discountType === "flat") {
      discounted = budget - discount;
    }

    if (discounted < 0) discounted = 0;
    const withGst = discounted * 1.1; // GST 10%
    return Number(withGst.toFixed(2));
  };

  const dealAmount = calcDealAmount();
  const installmentsTotal = installmentAmounts.reduce((sum, v) => sum + (parseFloat(v) || 0), 0);
  const diff = Number((dealAmount - installmentsTotal).toFixed(2));
  const isInstallmentSumOk = Math.abs(diff) < 0.01;

  useEffect(() => {
    if (paymentMode !== "installment") {
      setInstallmentAmounts([]);
      setInstallmentDates([]);
      return;
    }
    const n = Math.max(0, Number(installments) || 0);
    setInstallmentAmounts((prev) => {
      const next = Array.from({ length: n }, (_, i) => prev[i] ?? "");
      return next;
    });
    setInstallmentDates((prev) => {
      const next = Array.from({ length: n }, (_, i) => prev[i] ?? "");
      return next;
    });
  }, [installments, paymentMode]);

  const handleInstallmentAmountChange = (index, value) => {
    setInstallmentAmounts((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleInstallmentDateChange = (index, value) => {
    setInstallmentDates((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const distributeEvenly = () => {
    const n = installmentAmounts.length;
    if (!n) return;
    const total = dealAmount;
    const base = Math.floor((total / n) * 100) / 100;
    const amounts = Array.from({ length: n }, (_, i) =>
      i === n - 1 ? Number((total - base * (n - 1)).toFixed(2)) : base
    );
    setInstallmentAmounts(amounts.map((a) => a.toString()));
  };

  const setMonthlyDates = () => {
    const n = installmentDates.length;
    if (!n) return;
    const today = new Date();
    const dates = Array.from({ length: n }, (_, i) => {
      const date = new Date(today);
      date.setMonth(date.getMonth() + i);
      return date.toISOString().split('T')[0];
    });
    setInstallmentDates(dates);
  };

  const handleSend = async () => {
    if (!journey.clientEmail) {
      alert("Client email not available.");
      return;
    }

    if (paymentMode === "installment") {
      if (!Number(installments)) {
        alert("Please enter a valid number of installments.");
        return;
      }
      if (
        installmentAmounts.length !== Number(installments) ||
        installmentAmounts.some((v) => !v || Number(v) <= 0)
      ) {
        alert("Please enter an amount for every installment (greater than 0).");
        return;
      }
      if (installmentDates.some((d) => !d)) {
        alert("Please select a date for each installment.");
        return;
      }
      if (!isInstallmentSumOk) {
        const proceed = confirm(
          `The total of installments (₹${installmentsTotal.toLocaleString(
            "en-IN"
          )}) does not equal the deal amount (₹${dealAmount.toLocaleString("en-IN")}). Do you still want to send?`
        );
        if (!proceed) return;
      }
    }

    setIsSending(true);
    try {
      const payload = {
        finalBudget: Number(finalBudget) || 0,
        paymentMode,
        installments: paymentMode === "installment" ? Number(installments) || 0 : 0,
        installmentSchedule: paymentMode === "installment" ? installmentSchedule : "",
        installmentAmounts:
          paymentMode === "installment" ? installmentAmounts.map((x) => Number(x) || 0) : [],
        installmentDates: paymentMode === "installment" ? installmentDates : [], // NEW
        otherServices,
        note,
        requirements: journey.requirements,
        requirementOption: journey.requirementOption,
        offerTitle,
        offerExpiry,
        discountType,
        discountValue: Number(discountValue) || 0,
        dealAmount: calcDealAmount(),
      };

      const res = await api.post(`/sales-journey/${journey._id}/send-quote`, payload);
      alert(res.data?.message || "Quote sent to client.");
      onSent(res.data?.journey || null);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to send quote.");
      onSent(null);
    } finally {
      setIsSending(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      style={{ zIndex: 999999999 }}
    >
      <div className="absolute inset-0" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative z-[9999999999] w-full max-w-5xl mx-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 px-6 py-5">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Create Quote</h3>
                <p className="text-indigo-100 text-sm mt-1">
                  {journey.companyName} • {journey.clientName}
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
            {/* Budget & Discount Section */}
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-5 border border-gray-100">
              <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                Pricing Details
              </h4>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Base Amount</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                    <input
                      type="number"
                      value={finalBudget}
                      onChange={(e) => setFinalBudget(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">Discount Type</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDiscountType("percent")}
                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                          discountType === "percent"
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        Percentage
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiscountType("flat")}
                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                          discountType === "flat"
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        Flat Amount
                      </button>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Discount Value {discountType === "percent" ? "(%)" : "(₹)"}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100">
                  <div className="text-xs font-medium text-gray-600 mb-2">Final Amount</div>
                  <div className="text-2xl font-bold text-indigo-600">
                    ₹{dealAmount.toLocaleString("en-IN")}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Incl. GST 10%</div>
                </div>
              </div>
            </div>

            {/* Payment Mode Section */}
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-5 border border-gray-100">
              <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                Payment Configuration
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">Payment Mode</label>
                  <div className="flex gap-3">
                    <label className="flex-1">
                      <input
                        type="radio"
                        checked={paymentMode === "one-time"}
                        onChange={() => setPaymentMode("one-time")}
                        className="sr-only"
                      />
                      <div className={`py-2.5 px-4 rounded-lg border-2 text-center text-sm font-medium cursor-pointer transition-all ${
                        paymentMode === "one-time"
                          ? "border-indigo-500 bg-indigo-50 text-indigo-600"
                          : "border-gray-200 hover:border-gray-300 text-gray-600"
                      }`}>
                        One-time Payment
                      </div>
                    </label>
                    <label className="flex-1">
                      <input
                        type="radio"
                        checked={paymentMode === "installment"}
                        onChange={() => setPaymentMode("installment")}
                        className="sr-only"
                      />
                      <div className={`py-2.5 px-4 rounded-lg border-2 text-center text-sm font-medium cursor-pointer transition-all ${
                        paymentMode === "installment"
                          ? "border-indigo-500 bg-indigo-50 text-indigo-600"
                          : "border-gray-200 hover:border-gray-300 text-gray-600"
                      }`}>
                        Installments
                      </div>
                    </label>
                  </div>
                </div>

                {paymentMode === "installment" && (
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">
                      Number of Installments
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={installments}
                      onChange={(e) => setInstallments(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      placeholder="Enter number"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Installment Plan Box */}
            {paymentMode === "installment" && Number(installments) > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-xl p-5 border border-indigo-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800">Installment Breakdown</h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Define payment schedule for {installments} installment{installments > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={setMonthlyDates}
                      className="px-3 py-1.5 text-xs font-medium bg-white text-purple-600 border border-purple-200 rounded-lg hover:bg-purple-50 transition-all"
                    >
                      Set Monthly Dates
                    </button>
                    <button
                      type="button"
                      onClick={distributeEvenly}
                      className="px-3 py-1.5 text-xs font-medium bg-white text-indigo-600 border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-all"
                    >
                      Split Equally
                    </button>
                    <span className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
                      isInstallmentSumOk
                        ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                        : "bg-amber-100 text-amber-700 border border-amber-200"
                    }`}>
                      {isInstallmentSumOk ? "✓ Balanced" : "⚠ Unbalanced"}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                  {installmentAmounts.map((val, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-white rounded-lg p-3 border border-indigo-100 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-4">
                        {/* Installment Number */}
                        <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">
                          {idx + 1}
                        </div>

                        {/* Amount Input */}
                        <div className="flex-1">
                          <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                            Amount
                          </label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              value={val}
                              onChange={(e) => handleInstallmentAmountChange(idx, e.target.value)}
                              placeholder="Enter amount"
                              className="w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                          </div>
                        </div>

                        {/* Date Input */}
                        <div className="flex-1">
                          <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                            Due Date
                          </label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                              <HiCalendar className="w-4 h-4" />
                            </span>
                            <input
                              type="date"
                              value={installmentDates[idx] || ""}
                              onChange={(e) => handleInstallmentDateChange(idx, e.target.value)}
                              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-indigo-200 flex justify-between items-center">
                  <div className="text-sm">
                    <span className="text-gray-600">Total: </span>
                    <span className="font-bold text-gray-800">₹{installmentsTotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-600">Required: </span>
                    <span className="font-bold text-gray-800">₹{dealAmount.toLocaleString("en-IN")}</span>
                    {diff !== 0 && (
                      <span className={`ml-2 font-medium ${diff > 0 ? "text-red-600" : "text-emerald-600"}`}>
                        ({diff > 0 ? "+" : ""}₹{Math.abs(diff).toLocaleString("en-IN")})
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Additional Deliverables */}
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-5 border border-gray-100">
              <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                Additional Services
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SERVICES.map((s) => (
                  <div key={s} className="space-y-2">
                    <label className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 cursor-pointer transition-all">
                      <input
                        type="checkbox"
                        checked={otherServices.some((item) => item.name === s)}
                        onChange={() => {
                          setOtherServices((prev) => {
                            const exists = prev.find((x) => x.name === s);
                            if (exists) return prev.filter((x) => x.name !== s);
                            return [...prev, { name: s }];
                          });
                        }}
                        className="mt-0.5 w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                      />
                      <span className="text-sm text-gray-700 flex-1">{s}</span>
                    </label>

                    {otherServices.some((item) => item.name === s) && (
                      <div className="ml-10 space-y-2">
                        {(s.includes("AMC") || s.includes("Digital Marketing")) && (
                          <select
                            value={otherServices.find((item) => item.name === s)?.duration || ""}
                            onChange={(e) =>
                              setOtherServices((prev) =>
                                prev.map((item) =>
                                  item.name === s ? { ...item, duration: e.target.value } : item
                                )
                              )
                            }
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                          >
                            <option value="">Select Duration</option>
                            <option value="2 months">2 months</option>
                            <option value="3 months">3 months</option>
                            <option value="6 months">6 months</option>
                            <option value="1 year">1 year</option>
                          </select>
                        )}

                        {s === "SEO" && (
                          <>
                            <select
                              value={otherServices.find((item) => item.name === s)?.level || ""}
                              onChange={(e) =>
                                setOtherServices((prev) =>
                                  prev.map((item) =>
                                    item.name === s ? { ...item, level: e.target.value } : item
                                  )
                                )
                              }
                              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            >
                              <option value="">Select Level</option>
                              <option value="City Level">City Level</option>
                              <option value="State Level">State Level</option>
                              <option value="National Level">National Level</option>
                              <option value="International Level">International Level</option>
                            </select>

                            <select
                              value={otherServices.find((item) => item.name === s)?.keywords || ""}
                              onChange={(e) =>
                                setOtherServices((prev) =>
                                  prev.map((item) =>
                                    item.name === s ? { ...item, keywords: e.target.value } : item
                                  )
                                )
                              }
                              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            >
                              <option value="">Select Keywords</option>
                              <option value="8 Keywords">8 Keywords</option>
                              <option value="10 Keywords">10 Keywords</option>
                              <option value="15 Keywords">15 Keywords</option>
                            </select>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Offer Expiry and Note */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-5 border border-gray-100">
                <label className="block text-xs font-medium text-gray-600 mb-2">Quote Valid Until</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <HiCalendar className="w-5 h-5" />
                  </span>
                  <input
                    type="date"
                    value={offerExpiry}
                    onChange={(e) => setOfferExpiry(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-5 border border-gray-100">
                <label className="block text-xs font-medium text-gray-600 mb-2">Additional Notes</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="Any special terms or conditions..."
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-200">
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSend}
                disabled={isSending}
                className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-indigo-500/25"
              >
                {isSending ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <HiMail className="w-4 h-4" />
                )}
                <span>{isSending ? "Sending..." : "Send Quote"}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

//Monthly Completed Calendar Component
const MonthlyCompletedCalendar = ({ journeys, selectedDate, onDateSelect }) => {
  const currentDate = new Date();
  const [viewMonth, setViewMonth] = useState(currentDate.getMonth());
  const [viewYear, setViewYear] = useState(currentDate.getFullYear());

  // modal state for day details
  const [modalOpen, setModalOpen] = useState(false);
  const [modalJourneys, setModalJourneys] = useState([]);
  const [modalDay, setModalDay] = useState(null);

  // Days in month & first day
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();

  // Create grid
  const calendarDays = [];
  for (let i = 0; i < firstDayOfMonth; i++) calendarDays.push(null);
  for (let day = 1; day <= daysInMonth; day++) calendarDays.push(day);

  // Get journeys for specific date
  const getJourneysForDate = (day) => {
    if (!day) return [];
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return (journeys || []).filter((journey) => {
      if (!journey.attendanceMarkedAt) return false;
      const journeyDate = new Date(journey.attendanceMarkedAt).toISOString().split("T")[0];
      return journeyDate === dateStr;
    });
  };

  // Handle month navigation
  const handlePrevMonth = () => {
    setViewMonth((prev) => (prev === 0 ? 11 : prev - 1));
    if (viewMonth === 0) setViewYear((prev) => prev - 1);
  };

  const handleNextMonth = () => {
    setViewMonth((prev) => (prev === 11 ? 0 : prev + 1));
    if (viewMonth === 11) setViewYear((prev) => prev + 1);
  };

  // Open modal for a day
  const openDayModal = (day) => {
    const list = getJourneysForDate(day);
    setModalJourneys(list);
    setModalDay(day);
    setModalOpen(true);
    if (onDateSelect) onDateSelect(day);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-white to-blue-50 p-6 rounded-2xl border border-blue-100 shadow-xl"
      >
        {/* Header with Month Navigation */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 transition-all"
          >
            <HiChevronLeft className="w-5 h-5" />
          </button>
          <h3 className="text-2xl font-bold text-blue-700 flex items-center gap-2">
            <HiClipboardList className="w-6 h-6 text-blue-600" />
            {new Date(viewYear, viewMonth).toLocaleString("default", { month: "long", year: "numeric" })}
          </h3>
          <button
            onClick={handleNextMonth}
            className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 transition-all"
          >
            <HiChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-3 mb-8 text-center">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className={`py-2 rounded-lg font-semibold text-sm ${
                day === "Sun" ? "text-red-600" : "text-gray-600"
              }`}
            >
              {day}
            </div>
          ))}

          {calendarDays.map((day, index) => {
            const journeysForDay = getJourneysForDate(day);
            const isToday =
              day === currentDate.getDate() &&
              viewMonth === currentDate.getMonth() &&
              viewYear === currentDate.getFullYear();
            const isSelected = selectedDate === day;
            const dayOfWeek = day ? new Date(viewYear, viewMonth, day).getDay() : null;
            const isSunday = dayOfWeek === 0;

            return (
              <motion.div
                key={index}
                whileHover={{ scale: day ? 1.03 : 1 }}
                whileTap={{ scale: day ? 0.97 : 1 }}
                onClick={() => day && openDayModal(day)}
                className={`min-h-[90px] flex flex-col items-center justify-center rounded-xl cursor-pointer border text-sm font-medium transition-all duration-200
                  ${
                    !day
                      ? "bg-transparent border-transparent cursor-default"
                      : isSelected
                      ? "bg-blue-200 text-blue-800 border-blue-400 shadow-md"
                      : isToday
                      ? "bg-green-100 border-green-400 text-green-700 font-semibold"
                      : isSunday
                      ? "bg-red-100 text-red-700 border-red-300"
                      : journeysForDay.length > 0
                      ? "bg-purple-50 text-purple-700 border-purple-300 hover:bg-purple-100"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                  }`}
              >
                {day && (
                  <>
                    <div className="text-base">{day}</div>
                    {journeysForDay.length > 0 && (
                      <div className="text-xs mt-1 font-medium">
                        {journeysForDay.length} visit
                        {journeysForDay.length > 1 ? "s" : ""}
                      </div>
                    )}
                    {isSunday && <div className="text-[10px] text-red-600 mt-1">Holiday</div>}
                  </>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Selected Date Details (kept for inline view) */}
        {selectedDate && !modalOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="border-t border-blue-100 pt-6"
          >
            <h4 className="text-lg font-semibold text-blue-800 mb-4">
              Visits on {selectedDate}{" "}
              {new Date(viewYear, viewMonth).toLocaleString("default", { month: "long" })}
            </h4>

            {getJourneysForDate(selectedDate).length === 0 ? (
              <div className="text-center py-10 bg-gray-50 rounded-xl">
                <HiXCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No company visited on this day</p>
              </div>
            ) : (
              <div className="space-y-4">
                {getJourneysForDate(selectedDate).map((journey, index) => (
                  <motion.div
                    key={journey._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white p-5 rounded-xl border border-gray-200 shadow-md hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                        {journey.companyName?.charAt(0) || "C"}
                      </div>
                      <div className="flex-1">
                        <h5 className="font-semibold text-gray-900 text-base">
                          {journey.companyName}
                        </h5>
                        <p className="text-sm text-gray-600">{journey.clientName}</p>
                        <p className="text-sm text-gray-600">{journey.location}</p>
                        <div className="mt-2 flex items-center gap-2 text-xs text-green-600">
                          <HiCheckCircle className="w-4 h-4" />
                          Visited at{" "}
                          {new Date(journey.attendanceMarkedAt).toLocaleTimeString()}
                        </div>

                        {/* WhatsApp and Call Buttons */}
                        <div className="mt-3 flex gap-3">
                          {journey.clientPhone && (
                            <>
                              <a
                                href={`https://wa.me/${journey.clientPhone}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 bg-green-100 hover:bg-green-200 text-green-700 text-xs px-3 py-1 rounded-full font-medium transition-all"
                              >
                                <FaWhatsapp className="w-4 h-4" />
                                WhatsApp
                              </a>
                              <a
                                href={`tel:${journey.clientPhone}`}
                                className="flex items-center gap-1 bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs px-3 py-1 rounded-full font-medium transition-all"
                              >
                                <HiPhone className="w-4 h-4" />
                                Call
                              </a>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* Day visits modal */}
      {modalOpen && (
        <DayVisitsModal
          day={modalDay}
          month={viewMonth}
          year={viewYear}
          journeys={modalJourneys}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
};

// Modal component to show full details of visits on a day
function DayVisitsModal({ day, month, year, journeys = [], onClose }) {
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative z-10 w-full max-w-3xl bg-white rounded-2xl shadow-xl border border-gray-200 overflow-auto max-h-[80vh] p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">
            Visits on {day} {new Date(year, month).toLocaleString("default", { month: "long", year: "numeric" })}
          </h3>
          <button onClick={onClose} className="text-gray-500">✕</button>
        </div>

        {journeys.length === 0 ? (
          <div className="text-center py-10 text-gray-600">No visits recorded.</div>
        ) : (
          <div className="space-y-4">
            {journeys.map((j) => (
              <div key={j._id} className="p-4 border rounded-xl bg-gray-50">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                    {j.companyName?.charAt(0) || "C"}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-gray-900">{j.companyName}</h4>
                      <span className="text-xs text-gray-500">
                        {new Date(j.attendanceMarkedAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-700">
                      <div>
                        <div><strong>Client:</strong> {j.clientName || "N/A"}</div>
                        <div><strong>Email:</strong> {j.clientEmail || "N/A"}</div>
                        <div><strong>Phone:</strong> {j.clientPhone || "N/A"}</div>
                        <div><strong>Location:</strong> {j.attendanceLocation?.address || j.location || "N/A"}</div>
                      </div>
                      <div>
                        <div><strong>Requirement Option:</strong> {j.requirementOption || "N/A"}</div>
                        <div><strong>Requirements:</strong> <div className="mt-1 text-sm text-gray-600">{j.requirements || j.finalRequirements || "N/A"}</div></div>
                        <div className="mt-2"><strong>Budget:</strong> {j.budget ? `₹${Number(j.budget).toLocaleString()}` : (j.requirementPrice ? `₹${Number(j.requirementPrice).toLocaleString()}` : "N/A")}</div>
                      </div>
                    </div>

                    {j.otherServices && j.otherServices.length > 0 && (
                      <div className="mt-3 text-sm text-gray-700">
                        <strong>Other Services:</strong>
                        <ul className="list-disc ml-5 mt-1">
                          {j.otherServices.map((s, idx) => <li key={idx}>{s}</li>)}
                        </ul>
                      </div>
                    )}

                    {j.offerTitle && (
                      <div className="mt-3 text-sm text-gray-700">
                        <strong>Offer:</strong> {j.offerTitle} {j.offerExpiry ? `(valid till ${new Date(j.offerExpiry).toLocaleDateString()})` : ""}
                      </div>
                    )}

                    <div className="mt-4 flex items-center gap-3">
                      <a
                                
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 bg-green-100 hover:bg-green-200 text-green-700 text-xs px-3 py-1 rounded-full font-medium transition-all"
                              >
                                <FaWhatsapp className="w-4 h-4" />
                                WhatsApp
                              </a>
                              <a
                                
                                className="flex items-center gap-1 bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs px-3 py-1 rounded-full font-medium transition-all"
                              >
                                <HiPhone className="w-4 h-4" />
                                Call
                              </a>
                      <a href={`mailto:${j.clientEmail || ""}?subject=Follow up on ${encodeURIComponent(j.companyName || "")}`} className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm">
                        Email Client
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>,
    document.body
  );
}

export default SalesDashboard;
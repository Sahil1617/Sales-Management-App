import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import Sidebar from "../components/Sidebar";
import { motion } from "framer-motion";
import {
  HiUsers,
  HiChartPie,
  HiOfficeBuilding,
  HiSearch,
  HiBell,
  HiRefresh,
  HiFilter,
  HiEye,
  HiChartBar,
  HiUserGroup,
  HiX,
  HiLocationMarker,
  HiPhone,
  HiUser,
  HiUserAdd,
  HiTrash,
} from "react-icons/hi";
import { Trash, CheckCircle } from "react-feather";

// Import Leaflet components
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";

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

// Live Location Modal Component
const LiveLocationModal = ({ isOpen, onClose, member }) => {
  const mapRef = useRef(null);
  const routingControlRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // Custom icons
  const salesMemberIcon = new L.Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });

  const companyIcon = new L.Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
    iconSize: [25, 25],
    iconAnchor: [12, 25],
    popupAnchor: [0, -25],
  });

  // Coordinates
  const salesMemberPosition = [18.5204, 73.8567];
  const companyPosition = [18.5515, 73.9577];

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const distance = calculateDistance(
    ...salesMemberPosition,
    ...companyPosition
  );
  const estimatedTime = Math.round(distance * 12);

  const clientData = {
    name: "John Doe",
    phone: "+91 98765 43210",
    companyName: "Tech Solutions Pvt. Ltd.",
    companyLocation: "Kharadi, Pune, Maharashtra",
    visitTime: "10:30 AM",
    status: "Scheduled",
    distance: distance.toFixed(1),
    estimatedTime: estimatedTime,
  };

  // Initialize map and routing
  useEffect(() => {
    if (!isOpen) return;

    // Initialize map
    const map = L.map(mapRef.current).setView(salesMemberPosition, 13);
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    // Initialize routing control
    routingControlRef.current = L.Routing.control({
      waypoints: [
        L.latLng(salesMemberPosition[0], salesMemberPosition[1]),
        L.latLng(companyPosition[0], companyPosition[1]),
      ],
      routeWhileDragging: false,
      showAlternatives: false,
      lineOptions: {
        styles: [{ color: "#203B8F", opacity: 0.8, weight: 5 }],
        addWaypoints: false,
        extendToWaypoints: false,
        missingRouteTolerance: 0,
      },
      createMarker: () => null,
    }).addTo(map);

    // Add custom markers
    L.marker(salesMemberPosition, { icon: salesMemberIcon })
      .addTo(map)
      .bindPopup(
        `<div><strong>Sales Member</strong><br/>${member?.name}</div>`
      );

    L.marker(companyPosition, { icon: companyIcon })
      .addTo(map)
      .bindPopup(
        `<div><strong>Company</strong><br/>${clientData.companyName}</div>`
      );

    // Fit map to show both markers
    const bounds = L.latLngBounds([salesMemberPosition, companyPosition]);
    map.fitBounds(bounds, { padding: [50, 50] });

    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      routingControlRef.current = null;
    };
  }, [
    isOpen,
    salesMemberPosition,
    companyPosition,
    member,
    clientData.companyName,
  ]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", damping: 25 }}
        className="bg-white rounded-xl sm:rounded-2xl shadow-xl w-full max-w-5xl overflow-hidden my-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 border-b border-gray-200 gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white flex-shrink-0">
              <HiLocationMarker className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                Live Location & Client Visit
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 truncate">
                Tracking {member?.name}'s route to {clientData.companyName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 sm:relative sm:top-0 sm:right-0 p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <HiX className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Client Information */}
            <div className="space-y-3 sm:space-y-4">
              <h4 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-2">
                <HiUser className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                Client Visit Details
              </h4>

              <div className="bg-blue-50 p-3 sm:p-4 rounded-xl border border-blue-100">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <HiUser className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600" />
                  <span className="text-xs sm:text-sm font-medium text-blue-700">
                    Client Information
                  </span>
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <p className="text-xs sm:text-sm break-words">
                    <span className="font-medium">Name:</span> {clientData.name}
                  </p>
                  <p className="text-xs sm:text-sm break-words">
                    <span className="font-medium">Phone:</span>{" "}
                    {clientData.phone}
                  </p>
                </div>
              </div>

              <div className="bg-green-50 p-3 sm:p-4 rounded-xl border border-green-100">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <HiOfficeBuilding className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-600" />
                  <span className="text-xs sm:text-sm font-medium text-green-700">
                    Company Details
                  </span>
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <p className="text-xs sm:text-sm break-words">
                    <span className="font-medium">Company:</span>{" "}
                    {clientData.companyName}
                  </p>
                  <p className="text-xs sm:text-sm break-words">
                    <span className="font-medium">Location:</span>{" "}
                    {clientData.companyLocation}
                  </p>
                </div>
              </div>

              <div className="bg-purple-50 p-3 sm:p-4 rounded-xl border border-purple-100">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <HiEye className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-600" />
                  <span className="text-xs sm:text-sm font-medium text-purple-700">
                    Visit Schedule
                  </span>
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <p className="text-xs sm:text-sm">
                    <span className="font-medium">Time:</span>{" "}
                    {clientData.visitTime}
                  </p>
                  <p className="text-xs sm:text-sm">
                    <span className="font-medium">Distance:</span>{" "}
                    {clientData.distance} km
                  </p>
                  <p className="text-xs sm:text-sm flex items-center flex-wrap gap-2">
                    <span className="font-medium">Status:</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        clientData.status === "Scheduled"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {clientData.status}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Map Section */}
            <div className="space-y-3 sm:space-y-4">
              <h4 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-2">
                <HiLocationMarker className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                Real-time Vehicle Route
              </h4>

              <div className="bg-gray-100 rounded-xl overflow-hidden border border-gray-200 h-64 sm:h-80 relative">
                <div ref={mapRef} style={{ height: "100%", width: "100%" }} />

                {/* Route information overlay */}
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-white bg-opacity-90 rounded-lg p-2 sm:p-3 shadow-lg">
                  <div className="text-xs sm:text-sm font-semibold text-gray-800">
                    Route Details
                  </div>
                  <div className="text-xs text-gray-600 mt-1 space-y-0.5">
                    <div>Distance: {clientData.distance} km</div>
                    <div>ETA: {clientData.estimatedTime} min</div>
                    <div className="text-green-600 font-medium">
                      Road route calculated
                    </div>
                  </div>
                </div>
              </div>

              {/* Location Status */}
              <div className="bg-yellow-50 p-2.5 sm:p-3 rounded-lg border border-yellow-100">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <p className="text-xs sm:text-sm font-medium text-gray-900">
                    Live routing active
                  </p>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Distance: {clientData.distance} km
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 p-4 sm:p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm sm:text-base"
          >
            Close
          </button>
          <button
            onClick={() => {
              // Refresh route logic
              if (mapInstanceRef.current && routingControlRef.current) {
                mapInstanceRef.current.removeControl(routingControlRef.current);
                routingControlRef.current = L.Routing.control({
                  waypoints: [
                    L.latLng(salesMemberPosition[0], salesMemberPosition[1]),
                    L.latLng(companyPosition[0], companyPosition[1]),
                  ],
                  routeWhileDragging: false,
                  showAlternatives: false,
                  lineOptions: {
                    styles: [{ color: "#203B8F", opacity: 0.8, weight: 5 }],
                  },
                  createMarker: () => null,
                }).addTo(mapInstanceRef.current);
              }
            }}
            className="w-full sm:w-auto px-4 py-2.5 bg-[#203B8F] text-white rounded-lg hover:bg-[#1A2F75] transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            <HiRefresh className="w-4 h-4" />
            Refresh Route
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

function MembersTable({ members, loading, onViewLive, onDelete }) {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-48 sm:h-64">
        <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-4 border-[#203B8F] border-t-transparent"></div>
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="text-center py-8 sm:py-12 bg-white rounded-xl sm:rounded-2xl shadow-lg">
        <HiUserGroup className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-3 sm:mb-4" />
        <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">
          No members found
        </h3>
        <p className="text-sm sm:text-base text-gray-500 px-4">
          Start adding sales members to see them here
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden lg:block bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gradient-to-r from-[#ffac3f] to-[#fc7b7b] text-white">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                  Member
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                  Performance
                </th>
                <th className="px-6 py-4 text-center text-sm font-semibold uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {members.map((m, index) => (
                <motion.tr
                  key={m._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-gray-50/80 transition-all duration-200 group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-purple-400 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                        {m.name?.charAt(0) || "U"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{m.name}</p>
                        <p className="text-sm text-gray-500">Sales Member</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-gray-900 font-medium truncate">{m.phone}</p>
                      <p className="text-sm text-gray-600 truncate">{m.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                          <HiOfficeBuilding className="w-4 h-4 text-blue-500" />
                          {m.companiesVisited || 0}
                        </div>
                        <p className="text-xs text-gray-500">Companies</p>
                      </div>
                      <div className="w-px h-8 bg-gray-200"></div>
                      <div className="text-center">
                        <div className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                          <HiEye className="w-4 h-4 text-green-500" />
                          {m.totalVisits || 0}
                        </div>
                        <p className="text-xs text-gray-500">Visits</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        to={`/admin/report/${m._id}`}
                        className="inline-flex items-center gap-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200"
                      >
                        <HiChartBar className="w-4 h-4" />
                        <span className="text-sm font-medium">Report</span>
                      </Link>
                      <button
                        onClick={() => onViewLive(m)}
                        className="inline-flex items-center gap-1 px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors duration-200"
                      >
                        <HiEye className="w-4 h-4" />
                        <span className="text-sm font-medium">Live</span>
                      </button>
                      <button
                        onClick={() => onDelete(m)}
                        className="inline-flex items-center gap-1 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200"
                      >
                        <HiTrash className="w-4 h-4" />
                        <span className="text-sm font-medium">Delete</span>
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile/Tablet Card View */}
      <div className="lg:hidden space-y-4">
        {members.map((m, index) => (
          <motion.div
            key={m._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-xl shadow-lg p-4 sm:p-5 border border-gray-100"
          >
            {/* Member Header */}
            <div className="flex items-start gap-3 mb-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-purple-400 rounded-full flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                {m.name?.charAt(0) || "U"}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-gray-900 text-base sm:text-lg truncate">{m.name}</h3>
                <p className="text-sm text-gray-500">Sales Member</p>
                <div className="mt-2 space-y-1">
                  <p className="text-sm text-gray-700 font-medium truncate">{m.phone}</p>
                  <p className="text-xs sm:text-sm text-gray-600 truncate">{m.email}</p>
                </div>
              </div>
            </div>

            {/* Performance Stats */}
            <div className="flex items-center gap-4 py-3 px-4 bg-gray-50 rounded-lg mb-4">
              <div className="flex-1 text-center">
                <div className="flex items-center justify-center gap-1 text-base font-bold text-gray-900">
                  <HiOfficeBuilding className="w-4 h-4 text-blue-500" />
                  {m.companiesVisited || 0}
                </div>
                <p className="text-xs text-gray-500 mt-1">Companies</p>
              </div>
              <div className="w-px h-10 bg-gray-200"></div>
              <div className="flex-1 text-center">
                <div className="flex items-center justify-center gap-1 text-base font-bold text-gray-900">
                  <HiEye className="w-4 h-4 text-green-500" />
                  {m.totalVisits || 0}
                </div>
                <p className="text-xs text-gray-500 mt-1">Visits</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-3 gap-2">
              <Link
                to={`/admin/report/${m._id}`}
                className="flex flex-col items-center justify-center gap-1 py-2.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200"
              >
                <HiChartBar className="w-5 h-5" />
                <span className="text-xs font-medium">Report</span>
              </Link>
              <button
                onClick={() => onViewLive(m)}
                className="flex flex-col items-center justify-center gap-1 py-2.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors duration-200"
              >
                <HiEye className="w-5 h-5" />
                <span className="text-xs font-medium">Live</span>
              </button>
              <button
                onClick={() => onDelete(m)}
                className="flex flex-col items-center justify-center gap-1 py-2.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200"
              >
                <HiTrash className="w-5 h-5" />
                <span className="text-xs font-medium">Delete</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </>
  );
}

export default function Members() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [showLiveModal, setShowLiveModal] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [deleteMember, setDeleteMember] = useState(null);

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      setRefreshing(true);
      const res = await api.get("/admin/members");
      setMembers(res.data.members);
    } catch (err) {
      console.error("Failed to fetch members:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleViewLive = (member) => {
    setSelectedMember(member);
    setShowLiveModal(true);
  };

  const closeLiveModal = () => {
    setShowLiveModal(false);
    setSelectedMember(null);
  };

  const filteredMembers = members.filter(
    (member) =>
      member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.phone?.includes(searchTerm)
  );

  const totalCompanies = members.reduce(
    (sum, m) => sum + (m.companiesVisited || 0),
    0
  );
  const totalVisits = members.reduce((sum, m) => sum + (m.totalVisits || 0), 0);

  const openDeleteModal = (member) => {
    setDeleteMember(member);
    setIsConfirmOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteMember(null);
    setIsConfirmOpen(false);
  };

  const handleDeleteConfirmed = async () => {
    try {
      // Call API to delete member
      await api.delete(`/admin/members/${deleteMember._id}`);

      // Remove member from state
      setMembers((prev) => prev.filter((m) => m._id !== deleteMember._id));

      setIsConfirmOpen(false);
      setIsSuccessOpen(true);
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const Modal = ({ children, onClose }) => {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 p-4"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-xl sm:rounded-2xl shadow-lg w-full max-w-md p-5 sm:p-6"
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 p-4 sm:p-6 lg:p-8 lg:ml-64 transition-all duration-300">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 sm:mb-8"
        >
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-4">
            <div className="text-center sm:text-left px-2">
              <h1 className="text-2xl sm:text-3xl lg:text-3xl xl:text-4xl font-bold text-gray-900 leading-tight">
                Sales Members
              </h1>
              <p className="text-gray-600 mt-2 sm:mt-3 text-sm sm:text-base lg:text-lg">Manage and track your sales members' performance</p>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex-1 sm:flex-none"
              >
                <Link
                  to="/admin/add-member"
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-blue-200 
                 text-white px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg hover:from-orange-700 hover:to-purple-800 
                 transition-all duration-300 shadow-md w-full sm:w-auto text-sm sm:text-base"
                >
                  <HiUserAdd className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="font-medium">Add Member</span>
                </Link>
              </motion.div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchMembers}
                className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-white/80 backdrop-blur-sm border border-white/30 rounded-lg sm:rounded-2xl hover:bg-white transition-all shadow-lg"
              >
                <HiRefresh
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${refreshing ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline font-medium text-sm sm:text-base">Refresh</span>
              </motion.button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/80 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-white/30 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Total Members
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                    {members.length}
                  </p>
                </div>
                <div className="p-2.5 sm:p-3 bg-blue-100 rounded-lg">
                  <HiUserGroup className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/80 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-white/30 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Total Companies
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                    {totalCompanies}
                  </p>
                  <span className="text-gray-500 text-xs sm:text-sm font-light">(listed by each member)</span>
                </div>
                <div className="p-2.5 sm:p-3 bg-green-100 rounded-lg flex-shrink-0">
                  <HiOfficeBuilding className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/80 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-white/30 shadow-lg sm:col-span-2 lg:col-span-1"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">
                    Total Visits
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                    {totalVisits}
                  </p>
                </div>
                <div className="p-2.5 sm:p-3 bg-purple-100 rounded-lg">
                  <HiEye className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/80 backdrop-blur-sm p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-white/30 shadow-lg mb-6"
          >
            <div className="relative">
              <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search members by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 bg-transparent border-none focus:ring-0 focus:outline-none text-gray-700 placeholder-gray-500 text-sm sm:text-base"
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Members Table */}
        <MembersTable
          members={filteredMembers}
          loading={loading}
          onViewLive={handleViewLive}
          onDelete={openDeleteModal}
        />

        {/* Live Location Modal */}
        <LiveLocationModal
          isOpen={showLiveModal}
          onClose={closeLiveModal}
          member={selectedMember}
        />
      </div>

      {/* ======== Delete Confirmation Modal ======== */}
      {isConfirmOpen && deleteMember && (
        <Modal onClose={closeDeleteModal}>
          <div className="flex flex-col items-center text-center">
            <Trash size={50} className="text-red-500 mb-4 sm:mb-5" />
            <h2 className="text-xl sm:text-2xl font-bold mb-2 text-gray-800">
              Are you sure?
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mb-5 sm:mb-6 px-2">
              You want to delete <strong className="break-words">{deleteMember.name}</strong>?
            </p>
            <div className="flex gap-3 sm:gap-4 w-full sm:w-auto">
              <button
                onClick={closeDeleteModal}
                className="flex-1 sm:flex-none px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors text-sm sm:text-base"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirmed}
                className="flex-1 sm:flex-none px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg bg-gradient-to-r from-red-500 to-red-400 text-white hover:from-red-600 hover:to-red-500 transition-colors text-sm sm:text-base"
              >
                Yes, Delete it!
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ======== Success Modal ======== */}
      {isSuccessOpen && (
        <Modal onClose={() => setIsSuccessOpen(false)}>
          <div className="flex flex-col items-center text-center">
            <CheckCircle size={50} className="text-green-500 mb-4 sm:mb-5" />
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-5">
              Member Deleted Successfully!
            </h2>
            <button
              onClick={() => setIsSuccessOpen(false)}
              className="w-full sm:w-auto px-5 sm:px-6 py-2 sm:py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm sm:text-base"
            >
              OK
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
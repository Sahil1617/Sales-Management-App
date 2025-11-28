import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  HiArrowLeft,
  HiArrowRight,
  HiUser,
  HiUsers,
  HiOfficeBuilding,
  HiChartBar,
  HiViewList,
  HiLogout,
  HiBell,
  HiMenu,
  HiX,
} from "react-icons/hi";

export default function Sidebar() {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeHover, setActiveHover] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const links = [
    { name: "Dashboard", path: "/admin", icon: <HiViewList size={20} /> },
    { name: "Members List", path: "/admin/members", icon: <HiUser size={20} /> },
    { name: "Managers", path: "/admin/managers", icon: <HiUsers size={20} /> },
    { name: "Total Sales", path: "/admin/companies", icon: <HiOfficeBuilding size={20} /> },
    { name: "Reports", path: "/admin/reports", icon: <HiChartBar size={20} /> },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-[60] w-11 h-11 bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg flex items-center justify-center text-black hover:bg-white/20 transition-all"
      >
        {isMobileMenuOpen ? <HiX size={22} /> : <HiMenu size={22} />}
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 h-screen 
          bg-gradient-to-br from-orange-500/90 via-orange-600/90 to-pink-600/90 
          text-white shadow-2xl
          flex flex-col justify-between overflow-hidden
          transition-all duration-300 backdrop-blur-xl
          ${isCollapsed ? "w-20" : "w-64"}
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          z-50
        `}
      >
        {/* Decorative Glass Layer */}
        <div className="absolute inset-0 bg-white/5 backdrop-blur-sm pointer-events-none"></div>

        {/* Sidebar Top */}
        <div className="relative z-10 flex flex-col h-full">
          {/* Header */}
          {!isCollapsed && (
            <div className="flex flex-col items-center p-6 border-b border-white/20">
              <h2 className="text-2xl font-bold mt-3 tracking-tight">Admin Panel</h2>
              <p className="text-sm text-white/80">Sales Management</p>
            </div>
          )}

          {/* Nav Links */}
          <div className="flex flex-col mt-5 px-3 space-y-1">
            {links.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                onMouseEnter={() => setActiveHover(link.name)}
                onMouseLeave={() => setActiveHover(null)}
                className={({ isActive }) =>
                  `
                  flex items-center gap-3 px-4 py-3 rounded-xl relative overflow-hidden
                  transition-all duration-200 group text-[15px]
                  ${
                    isActive
                      ? "bg-white/20 text-white shadow-lg border border-white/30"
                      : "text-white/80 hover:bg-white/10 hover:border hover:border-white/10"
                  }
                `
                }
                title={isCollapsed ? link.name : ""}
              >
                <span className="relative">
                  {link.icon}
                  <span className="absolute inset-0 bg-white/20 blur-md opacity-0 group-hover:opacity-40 transition"></span>
                </span>

                {!isCollapsed && (
                  <span className="font-medium tracking-wide">{link.name}</span>
                )}

                {/* Hover Indicator */}
                {!isCollapsed && activeHover === link.name && (
                  <div className="absolute right-3 w-2 h-2 rounded-full bg-white shadow-md animate-pulse"></div>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="relative z-10 p-4 border-t border-white/20 space-y-3">
          {/* Notifications */}
          {/* {!isCollapsed ? (
            <div className="flex items-center justify-between bg-white/10 px-4 py-3 rounded-xl border border-white/10 hover:bg-white/15 transition cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <HiBell size={18} className="group-hover:animate-ping" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>
                </div>
                <span className="text-sm">Notifications</span>
              </div>
              <span className="px-2 py-0.5 bg-red-400/30 rounded-full text-xs font-medium">3</span>
            </div>
          ) : (
            <button className="relative w-full flex items-center justify-center bg-white/10 p-3 rounded-xl border border-white/10 hover:bg-white/20 transition">
              <HiBell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>
            </button>
          )} */}

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white/10 rounded-xl border border-white/20 hover:bg-white/20 transition font-medium"
          >
            <HiLogout size={18} />
            {!isCollapsed && <span className="text-sm">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

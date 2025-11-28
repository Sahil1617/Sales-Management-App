// App.jsx
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import AdminLayout from "./pages/AdminLayout";
import Members from "./pages/Members";
import MemberReport from "./pages/MemberReport";
import Companies from "./pages/Companies";
import AdminManagers from "./pages/AdminManagers";
import Reports from "./pages/Reports";
import LiveLocation from "./pages/LiveLocation";
import Login from "./pages/auth/Login";
// import Signup from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import SalesDashboard from "./pages/SalesDashboard";
import AddMember from "./pages/AddMember";
import { setToken } from "./api";
import { ManagerLayout, ManagerMembers, ManagerMemberReport } from "./pages/ManagerDashboard";

// If you stored token in localStorage
const token = localStorage.getItem("token");
if (token) setToken(token);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
          {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        {/* <Route path="/signup" element={<Signup />} /> */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/sales-dashboard" element={<SalesDashboard />} />

        {/* ✅ Nested admin routes */}
        <Route path="/admin" element={<AdminLayout />} />      {/* Admin Dashboard */}
        <Route path="/admin/members" element={<Members />} />  {/* Full page Members */}
        <Route path="/admin/add-member" element={<AddMember />} />
        <Route path = "/admin/companies" element={<Companies />} />
        <Route path="/admin/reports" element={<Reports />} />
        <Route path="/admin/managers" element={<AdminManagers />} />
        <Route path="/admin/report/:id" element={<MemberReport />} />
        <Route path="/admin/live/:id" element={<LiveLocation />} />

        {/* Manager routes */}
        <Route path="/manager" element={<ManagerLayout />} />
        <Route path="/manager/members" element={<ManagerMembers />} />
        <Route path="/manager/report/:id" element={<ManagerMemberReport />} />
      </Routes>
    </BrowserRouter>
  );
}

import React, { useState, useEffect } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HiEye,
  HiEyeOff,
  HiMail,
  HiLockClosed,
  HiUser,
  HiPhone,
  HiArrowRight,
} from "react-icons/hi";

const AddMember = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "sales", // sales | manager
    managerId: "",
  });
  const [managers, setManagers] = useState([]);
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  useEffect(() => {
    // Load managers for assignment when creating sales members
    (async () => {
      try {
        const res = await api.get("/admin/managers");
        setManagers(res.data.managers || []);
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    try {
      const res = await api.post("/auth/signup", form);
      setMessage("Member added successfully!");
      setTimeout(() => navigate("/admin/members"), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to add member.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col lg:flex-row w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Left Side - Add Member Form */}
        <div className="w-full lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full max-w-md mx-auto"
          >
            {/* Header */}
            <div className="text-center mb-10">
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#203B8F] to-[#9C51E0] bg-clip-text text-transparent mb-3">
                Add New Member
              </h1>
              <p className="text-gray-600">
                Fill in details
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div className="relative">
                <HiUser className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl 
                  focus:ring-2 focus:ring-[#203B8F] focus:border-transparent transition-all"
                  required
                />
              </div>

              {/* Email */}
              <div className="relative">
                <HiMail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl 
                  focus:ring-2 focus:ring-[#203B8F] focus:border-transparent transition-all"
                  required
                />
              </div>

              {/* Phone */}
              <div className="relative">
                <HiPhone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl 
                  focus:ring-2 focus:ring-[#203B8F] focus:border-transparent transition-all"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl 
                  focus:ring-2 focus:ring-[#203B8F] focus:border-transparent transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <HiEyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <HiEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>

              {/* Role */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#203B8F] focus:border-transparent"
                >
                  <option value="sales">Sales Member</option>
                  <option value="manager">Manager</option>
                </select>
              </div>

              {/* Manager selection for sales role */}
              {form.role === "sales" && (
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assign Manager (optional)</label>
                  <select
                    name="managerId"
                    value={form.managerId}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#203B8F] focus:border-transparent"
                  >
                    <option value="">-- None --</option>
                    {managers.map(m => (
                      <option key={m._id} value={m._id}>{m.name} ({m.email})</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Submit */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#203B8F] to-[#9C51E0] text-white 
                py-3 px-4 rounded-xl font-medium hover:shadow-lg transition-all flex 
                items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Adding...</span>
                  </>
                ) : (
                  <>
                    <span>Add Member</span>
                    <HiArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>

              {/* Message */}
              {message && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-3 rounded-xl text-sm ${
                    message.includes("failed")
                      ? "bg-red-50 border border-red-200 text-red-600"
                      : "bg-green-50 border border-green-200 text-green-600"
                  }`}
                >
                  {message}
                </motion.div>
              )}
            </form>
            {/* back home */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => navigate("/admin/members")}
                  className=" text-md text-[#203B8F] hover:text-[#9C51E0] transition-colors duration-200 mt-5 mr-2"
                > ← Back
                </button>
              </div>
          </motion.div>
        </div>

        {/* Right Side - Illustration */}
        <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-[#203B8F] to-[#9C51E0] relative items-center justify-center p-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center text-white max-w-sm"
          >
            <div className="w-24 h-24 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
              <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                <HiUser className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold mb-4">Build Your Team</h2>
            <p className="text-white/80 leading-relaxed">
              Add new sales members to your team and give them instant access to
              tools for client management, tracking, and achieving goals.
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default AddMember;

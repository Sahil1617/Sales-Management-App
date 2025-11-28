import React, { useState } from "react";
import api, { setToken } from "../../api";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { HiEye, HiEyeOff, HiMail, HiLockClosed , HiArrowRight } from "react-icons/hi";

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage(""); // Clear message when user starts typing
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    
    try {
      const res = await api.post("/auth/login", form);
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);

      // Redirect based on role
      if (res.data.user.role === "admin") {
        navigate("/admin");
      } else if (res.data.user.role === "manager") {
        navigate("/manager");
      } else {
        navigate("/sales-dashboard");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col lg:flex-row w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Left Side - Login Form */}
        <div className="w-full lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full max-w-md mx-auto"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#203B8F] to-[#9C51E0] bg-clip-text text-transparent mb-3">
                Welcome Back
              </h1>
              <p className="text-gray-600">Login to your account</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <HiMail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  name="email"
                  placeholder="Email address"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#203B8F] focus:border-transparent transition-all duration-200"
                  required
                />
              </div>

              {/* Password Field */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <HiLockClosed className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#203B8F] focus:border-transparent transition-all duration-200"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <HiEyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <HiEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>

              

              {/* Submit Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#203B8F] to-[#9C51E0] text-white py-3 px-4 rounded-xl font-medium hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Login</span>
                    <HiArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>

              {/* Error Message */}
              {message && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm"
                >
                  {message}
                </motion.div>
              )}
            </form>

            {/* Forgot Password */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className=" text-sm text-[#203B8F] hover:text-[#9C51E0] transition-colors duration-200 mt-5"
                >
                  Forgot your password?
                </button>
              </div>

            {/* back home */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className=" text-sm text-[#203B8F] hover:text-[#9C51E0] transition-colors duration-200 mt-5"
                > ← Back to Home
                </button>
              </div>

            {/* <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">Don't have an account? 
              <a href="/signup" className="text-indigo-600 font-medium ml-1 hover:text-indigo-500 transition-colors">
                Sign Up
              </a>
            </p>
          </div> */}
          
          </motion.div>
        </div>

        {/* Right Side - Decorative Image */}
        <div className="hidden lg:block w-1/2 relative bg-gradient-to-br from-[#203B8F] to-[#9C51E0] overflow-hidden">
          {/* Semi-circle Pattern */}
          <div className="absolute -left-24 -top-24 w-96 h-96 bg-white/10 rounded-full"></div>
          <div className="absolute -right-32 -bottom-32 w-80 h-80 bg-white/10 rounded-full"></div>
          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full"></div>
          
          {/* Content */}
          <div className="absolute inset-0 flex items-center justify-center p-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="text-center text-white"
            >
              <div className="w-24 h-24 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                  <HiLockClosed className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold mb-4">Sales Journey Manager</h2>
              <p className="text-white/80 leading-relaxed">
                Track your sales team's performance, manage client visits, and analyze performance metrics all in one place.
              </p>
            </motion.div>
          </div>

          {/* Floating Elements */}
          <div className="absolute top-20 left-20 w-8 h-8 bg-white/10 rounded-full backdrop-blur-sm"></div>
          <div className="absolute top-40 right-16 w-6 h-6 bg-white/20 rounded-full backdrop-blur-sm"></div>
        </div>

        {/* Mobile Decorative Elements */}
        <div className="lg:hidden absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-br from-[#203B8F] to-[#9C51E0] opacity-10 rounded-tl-full"></div>
        <div className="lg:hidden absolute top-0 left-0 w-16 h-16 bg-gradient-to-br from-[#203B8F] to-[#9C51E0] opacity-10 rounded-br-full"></div>
      </motion.div>
    </div>
  );
};

export default Login;
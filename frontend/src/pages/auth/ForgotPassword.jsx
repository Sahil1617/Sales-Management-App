import React, { useState } from "react";
import api from "../../api";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { HiMail, HiArrowLeft, HiKey, HiShieldCheck } from "react-icons/hi";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setMessage(res.data.message);
      // Redirect to reset password after a short delay
      setTimeout(() => navigate("/reset-password"), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error sending OTP. Please try again.");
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
        {/* Left Side - Form */}
        <div className="w-full lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full max-w-md mx-auto"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-[#203B8F] to-[#9C51E0] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <HiKey className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#203B8F] to-[#9C51E0] bg-clip-text text-transparent mb-3">
                Reset Password
              </h1>
              <p className="text-gray-600">Enter your email to receive OTP</p>
            </div>

            {/* Back to Login */}
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-[#203B8F] hover:text-[#9C51E0] transition-colors mb-6"
            >
              <HiArrowLeft className="w-4 h-4" />
              <span className="text-sm font-medium">Back to Login</span>
            </Link>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <HiMail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setMessage("");
                  }}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#203B8F] focus:border-transparent transition-all duration-200"
                  required
                />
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
                    <span>Sending OTP...</span>
                  </>
                ) : (
                  <>
                    <span>Send OTP</span>
                    <HiShieldCheck className="w-4 h-4" />
                  </>
                )}
              </motion.button>

              {/* Success/Error Message */}
              {message && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-3 rounded-xl text-sm ${
                    message.includes("Error") 
                      ? "bg-red-50 border border-red-200 text-red-600"
                      : "bg-green-50 border border-green-200 text-green-600"
                  }`}
                >
                  {message}
                </motion.div>
              )}
            </form>

            {/* Help Text */}
            <p className="text-sm text-gray-500 text-center mt-6">
              We'll send a 6-digit OTP to your email address to reset your password.
            </p>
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
                  <HiShieldCheck className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold mb-4">Secure Password Reset</h2>
              <p className="text-white/80 leading-relaxed">
                We use a secure OTP system to verify your identity and protect your account from unauthorized access.
              </p>
            </motion.div>
          </div>

          {/* Floating Elements */}
          <div className="absolute top-20 left-20 w-8 h-8 bg-white/10 rounded-full backdrop-blur-sm"></div>
          <div className="absolute bottom-32 right-20 w-12 h-12 bg-white/15 rounded-full backdrop-blur-sm"></div>
          <div className="absolute top-40 right-16 w-6 h-6 bg-white/20 rounded-full backdrop-blur-sm"></div>
        </div>

        {/* Mobile Decorative Elements */}
        <div className="lg:hidden absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-br from-[#203B8F] to-[#9C51E0] opacity-10 rounded-tl-full"></div>
        <div className="lg:hidden absolute top-0 left-0 w-16 h-16 bg-gradient-to-br from-[#203B8F] to-[#9C51E0] opacity-10 rounded-br-full"></div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
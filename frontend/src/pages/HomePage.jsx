import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  FaFacebook, 
  FaTwitter, 
  FaInstagram, 
  FaLinkedin,
  FaChartLine,
  FaUsers,
  FaClipboardCheck,
  FaMobileAlt,
  FaRocket,
  FaShieldAlt,
  FaArrowRight,
  FaCheckCircle,
  FaBars,
  FaTimes,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaClock,
  FaGlobe,
  FaHandshake
} from "react-icons/fa";

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-gradient-to-br from-[#203B8F] via-[#3651a3] to-[#E4016E] text-white">
      {/* Animated Background Overlay */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-float"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-300 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-float-delay"></div>
      </div>

      {/* Navbar */}
      <header className="bg-[#203B8F]/90 backdrop-blur-md shadow-xl sticky top-0 z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="flex items-center space-x-3"
            >
              <img
  src="/DWI_logo.png"
  alt="DW Innovation Logo"
  className="max-h-16 max-w-30 object-contain bg-white rounded-lg p-1"
 />

              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-wide">
                  DW Innovation
                </h1>
                <p className="text-xs text-white/70">Sales Management App</p>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="space-x-8 hidden md:flex">
              <NavItem to="/">Home</NavItem>
              <NavItem to="#features">Features</NavItem>
              <NavItem to="#about">About</NavItem>
              <NavItem to="#pricing">Pricing</NavItem>
              <NavItem to="#contact">Contact</NavItem>
            </nav>

            <div className="hidden md:block">
              <Link
                to="/login"
                className="bg-[#E4016E] hover:bg-pink-600 text-white px-6 py-2.5 rounded-full transition-all transform hover:scale-105 shadow-lg"
              >
                Login
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden text-2xl"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:hidden mt-4 space-y-3 pb-4 border-t border-white/10 pt-4"
            >
              <MobileNavItem to="/">Home</MobileNavItem>
              <MobileNavItem to="#features">Features</MobileNavItem>
              <MobileNavItem to="#about">About</MobileNavItem>
              <MobileNavItem to="#pricing">Pricing</MobileNavItem>
              <MobileNavItem to="#contact">Contact</MobileNavItem>
              <Link 
                to="/login" 
                className="block text-center bg-[#E4016E] hover:bg-pink-600 text-white px-6 py-2.5 rounded-full transition-all mt-4"
              >
                Login
              </Link>
            </motion.div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col justify-center items-center text-center px-6 py-24 min-h-[80vh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          <img 
            src="/DWI_logo.png"
            alt="DW Innovation"
            className="h-30 w-70 mx-auto object-contain bg-white/60 backdrop-blur-sm rounded-2xl p-4"
          />
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight"
        >
          Transform Your
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300">
            Sales Performance
          </span>
          <span className="text-2xl md:text-3xl block mt-4 font-normal">
            with DW Innovation
          </span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="max-w-3xl text-xl mb-10 text-white/90"
        >
          DW Innovation's Sales Management App streamlines your entire sales process with intelligent tracking, 
          real-time analytics, automated reporting, and powerful client management tools - all in one platform.
        </motion.p>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Link
            to="/login"
            className="group bg-[#E4016E] hover:bg-pink-600 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all transform hover:scale-105 shadow-2xl flex items-center justify-center space-x-2"
          >
            <span>Get Started Now</span>
            <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 bg-white/5 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h3 className="text-4xl md:text-5xl font-bold mb-4">
              Powerful Features by DW Innovation
            </h3>
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              Everything you need to accelerate your sales cycle and close more deals
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<FaChartLine />} 
              title="Real-Time Analytics" 
              description="Monitor your sales metrics with live dashboards. Track performance, identify trends, and make data-driven decisions instantly."
              delay={0.1}
            />
            <FeatureCard 
              icon={<FaUsers />} 
              title="Smart CRM Integration" 
              description="Manage all your customer relationships in one place. Track interactions, schedule follow-ups, and never miss an opportunity."
              delay={0.2}
            />
            <FeatureCard 
              icon={<FaClipboardCheck />} 
              title="Automated Reporting" 
              description="Generate comprehensive reports automatically. Save hours of manual work and keep stakeholders informed effortlessly."
              delay={0.3}
            />
            <FeatureCard 
              icon={<FaMobileAlt />} 
              title="Mobile Accessibility" 
              description="Access your sales data anywhere, anytime. Our mobile-optimized platform keeps you connected on the go."
              delay={0.4}
            />
            <FeatureCard 
              icon={<FaRocket />} 
              title="AI-Powered Insights" 
              description="Leverage artificial intelligence to predict sales trends, identify hot leads, and optimize your sales strategy."
              delay={0.5}
            />
            <FeatureCard 
              icon={<FaShieldAlt />} 
              title="Enterprise Security" 
              description="Bank-level encryption and security protocols ensure your sensitive sales data is always protected."
              delay={0.6}
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6 bg-gradient-to-r from-[#203B8F] to-[#3651a3]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              DW Innovation by the Numbers
            </h3>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
          >
            <StatCard number="50%" label="Increase in Sales" />
            <StatCard number="10K+" label="Active Users" />
            <StatCard number="99.9%" label="Uptime" />
            <StatCard number="24/7" label="Support" />
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-6 bg-white/5 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h3 className="text-4xl md:text-5xl font-bold mb-4">
              How DW Innovation Works
            </h3>
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              Get started in minutes with our simple 3-step process
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            <StepCard 
              number="1" 
              title="Sign Up & Setup" 
              description="Create your account and customize your dashboard in minutes. No technical expertise required."
              delay={0.2}
            />
            <StepCard 
              number="2" 
              title="Import Your Data" 
              description="Seamlessly import your existing customer data and sales information from any platform."
              delay={0.4}
            />
            <StepCard 
              number="3" 
              title="Start Selling Smarter" 
              description="Access powerful insights, automate tasks, and watch your sales performance soar."
              delay={0.6}
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h3 className="text-4xl md:text-5xl font-bold mb-4">
              DW Innovation Pricing Plans
            </h3>
            <p className="text-xl text-white/80">
              Choose the perfect plan for your team
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            <PricingCard 
              title="Starter" 
              price="$29" 
              features={[
                "Up to 5 team members",
                "Basic analytics dashboard",
                "Email support",
                "Mobile app access",
                "1GB storage"
              ]}
              delay={0.2}
            />
            <PricingCard 
              title="Professional" 
              price="$79" 
              features={[
                "Up to 20 team members",
                "Advanced analytics",
                "Priority support",
                "API access",
                "Custom integrations",
                "10GB storage"
              ]}
              popular={true}
              delay={0.3}
            />
            <PricingCard 
              title="Enterprise" 
              price="Custom" 
              features={[
                "Unlimited team members",
                "Custom analytics",
                "Dedicated account manager",
                "Advanced security features",
                "Unlimited storage",
                "Custom training"
              ]}
              delay={0.4}
            />
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="bg-white text-[#203B8F] py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <img 
              src="/DWI_logo.png"
              alt="DW Innovation"
              className="h-20 w-20 mx-auto object-contain bg-gray-100 rounded-2xl p-3 mb-6"
            />
            <h3 className="text-4xl md:text-5xl font-bold mb-4">
              About DW Innovation
            </h3>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h4 className="text-2xl font-bold mb-4">Our Mission at DW Innovation</h4>
              <p className="text-lg mb-6 text-gray-700">
                DW Innovation is dedicated to revolutionizing how sales teams operate. Our cutting-edge Sales Management App 
                combines powerful analytics, intelligent automation, and intuitive design to help 
                businesses of all sizes achieve their sales goals and drive growth.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <FaGlobe className="text-[#E4016E] text-2xl" />
                  <span className="font-semibold">Global Reach</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaClock className="text-[#E4016E] text-2xl" />
                  <span className="font-semibold">Real-Time Data</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaHandshake className="text-[#E4016E] text-2xl" />
                  <span className="font-semibold">Customer First</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaRocket className="text-[#E4016E] text-2xl" />
                  <span className="font-semibold">Innovation</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="bg-gradient-to-br from-[#203B8F] to-[#E4016E] p-8 rounded-2xl text-white"
            >
              <h4 className="text-2xl font-bold mb-4">Why Choose DW Innovation?</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <FaCheckCircle className="text-green-400 mt-1" />
                  <span>Industry-leading sales intelligence platform</span>
                </li>
                <li className="flex items-start gap-3">
                  <FaCheckCircle className="text-green-400 mt-1" />
                  <span>Trusted by Fortune 500 companies</span>
                </li>
                <li className="flex items-start gap-3">
                  <FaCheckCircle className="text-green-400 mt-1" />
                  <span>Award-winning customer support team</span>
                </li>
                <li className="flex items-start gap-3">
                  <FaCheckCircle className="text-green-400 mt-1" />
                  <span>Continuous innovation and updates</span>
                </li>
                <li className="flex items-start gap-3">
                  <FaCheckCircle className="text-green-400 mt-1" />
                  <span>Seamless integration with existing tools</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="bg-gradient-to-r from-[#203B8F] to-[#3651a3] py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h3 className="text-4xl md:text-5xl font-bold mb-4">
              Get In Touch with DW Innovation
            </h3>
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              Have questions? Our team at DW Innovation is here to help you succeed
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <ContactCard 
              icon={<FaEnvelope />}
              title="Email Us"
              content="support@dwinnovation.com"
              delay={0.2}
            />
            <ContactCard 
              icon={<FaPhone />}
              title="Call Us"
              content="+91-1234567890"
              delay={0.3}
            />
            <ContactCard 
              icon={<FaMapMarkerAlt />}
              title="Visit Us"
              content="DW Innovation, Pune"
              delay={0.4}
            />
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-center"
          >
            <p className="text-lg mb-6">Follow DW Innovation on social media</p>
            <div className="flex justify-center space-x-6 text-3xl">
              <a href="#" className="hover:text-pink-300 transition-colors"><FaFacebook /></a>
              <a href="#" className="hover:text-pink-300 transition-colors"><FaTwitter /></a>
              <a href="#" className="hover:text-pink-300 transition-colors"><FaInstagram /></a>
              <a href="#" className="hover:text-pink-300 transition-colors"><FaLinkedin /></a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1a2d5e] text-white py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img 
                  src="/DWI_logo.png"
                  alt="DW Innovation"
                  className="h-8 w-8 object-contain bg-white rounded-lg p-1"
                />
                <div>
                  <h4 className="text-xl font-bold">DW Innovation</h4>
                  <p className="text-xs text-white/70">Sales Management App</p>
                </div>
              </div>
              <p className="text-white/70">
                Empowering sales teams to achieve extraordinary results.
              </p>
            </div>
            
            <div>
              <h5 className="font-semibold mb-4">Quick Links</h5>
              <ul className="space-y-2 text-white/70">
                <li><a href="#features" className="hover:text-white transition">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition">Pricing</a></li>
                <li><a href="#about" className="hover:text-white transition">About</a></li>
                <li><a href="#contact" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold mb-4">Resources</h5>
              <ul className="space-y-2 text-white/70">
                <li><a href="#" className="hover:text-white transition">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition">API Reference</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Support</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold mb-4">Legal</h5>
              <ul className="space-y-2 text-white/70">
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition">Cookie Policy</a></li>
                <li><a href="#" className="hover:text-white transition">GDPR</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 text-center text-white/70">
            <p>© {new Date().getFullYear()} Sahil Jadhav</p>
            <p>All rights reserved</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(10px) translateX(-10px); }
          75% { transform: translateY(-10px) translateX(20px); }
        }
        .animate-float {
          animation: float 20s ease-in-out infinite;
        }
        .animate-float-delay {
          animation: float 20s ease-in-out infinite;
          animation-delay: 5s;
        }
      `}</style>
    </div>
  );
}

// Helper Components remain the same
const NavItem = ({ to, children }) => (
  <a
    href={to}
    className="text-white hover:text-pink-300 transition-colors duration-200 font-medium"
  >
    {children}
  </a>
);

const MobileNavItem = ({ to, children }) => (
  <a
    href={to}
    className="block text-white/90 hover:text-white transition-colors duration-200 font-medium py-2"
  >
    {children}
  </a>
);

const FeatureCard = ({ icon, title, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, delay }}
    className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:bg-white/15 hover:border-pink-300/50 transition-all duration-300 group"
  >
    <div className="text-4xl text-pink-300 mb-4 group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h4 className="text-xl font-bold mb-3">{title}</h4>
    <p className="text-white/80">{description}</p>
  </motion.div>
);

const StatCard = ({ number, label }) => (
  <div className="text-center">
    <div className="text-5xl font-bold text-pink-300 mb-2">{number}</div>
    <div className="text-white/80">{label}</div>
  </div>
);

const StepCard = ({ number, title, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, delay }}
    className="text-center"
  >
    <div className="w-16 h-16 bg-[#E4016E] rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
      {number}
    </div>
    <h4 className="text-xl font-bold mb-3">{title}</h4>
    <p className="text-white/80">{description}</p>
  </motion.div>
);

const PricingCard = ({ title, price, features, popular, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, delay }}
    className={`relative bg-white/10 backdrop-blur-md rounded-2xl p-8 border ${
      popular ? 'border-pink-400 scale-105' : 'border-white/20'
    } hover:bg-white/15 transition-all duration-300`}
  >
    {popular && (
      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
        <span className="bg-[#E4016E] text-white px-4 py-1 rounded-full text-sm font-semibold">
          Most Popular
        </span>
      </div>
    )}
    <h4 className="text-2xl font-bold mb-2">{title}</h4>
    <div className="text-4xl font-bold mb-6">
      {price}
      {price !== "Custom" && <span className="text-lg text-white/70">/month</span>}
    </div>
    <ul className="space-y-3 mb-8">
      {features.map((feature, index) => (
        <li key={index} className="flex items-start text-white/90">
          <FaCheckCircle className="text-green-400 mr-3 mt-0.5" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
    <button className={`w-full py-3 rounded-full font-semibold transition-all ${
      popular 
        ? 'bg-[#E4016E] hover:bg-pink-600' 
        : 'bg-white/20 hover:bg-white/30'
    }`}>
      Choose Plan
    </button>
  </motion.div>
);

const ContactCard = ({ icon, title, content, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, delay }}
    className="text-center bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20"
  >
    <div className="text-3xl text-pink-300 mb-3 flex justify-center">{icon}</div>
    <h4 className="font-semibold mb-2">{title}</h4>
    <p className="text-white/80">{content}</p>
  </motion.div>
);
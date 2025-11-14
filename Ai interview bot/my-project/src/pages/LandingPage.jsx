import React from "react";
import { Link } from "react-router-dom";

const features = [
  {
    title: "Admin Portal",
    desc: "Manage job requirements, create student accounts, and monitor overall performance.",
    icon: "🛠️",
    gradient: "from-indigo-500 to-purple-500",
  },
  {
    title: "Staff Portal",
    desc: "Upload questions, evaluate candidate responses, and support recruitment workflows.",
    icon: "👩‍🏫",
    gradient: "from-green-500 to-emerald-500",
  },
  {
    title: "Candidate Portal",
    desc: "Students can log in, upload resumes, attend quizzes, coding rounds, and interviews.",
    icon: "🎓",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    title: "AI-Powered Screening",
    desc: "Automatic resume analysis, quiz generation, and real-time interview assistance.",
    icon: "🤖",
    gradient: "from-yellow-500 to-orange-500",
  },
  {
    title: "Secure Identity Verification",
    desc: "OTP, ID checks, face recognition, and liveness detection to prevent cheating.",
    icon: "🔒",
    gradient: "from-red-500 to-pink-500",
  },
  {
    title: "Detailed Reports",
    desc: "Get insights with scores, logs, and candidate performance analytics.",
    icon: "📊",
    gradient: "from-indigo-500 to-blue-500",
  },
];

export default function LandingPage() {
  return (
    <div className="bg-white text-gray-900 font-sans min-h-screen overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-lg shadow-xl rounded-full px-8 py-4 z-50 border border-gray-200/50">
        <div className="flex items-center justify-between space-x-8">
          <div className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            AI Interview Bot
          </div>
          <div className="flex space-x-6">
            <Link
              to="/login"
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-full hover:shadow-lg transform hover:scale-105 transition-all duration-300"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-6 py-2 text-gray-700 font-medium rounded-full hover:bg-gray-100 transition-all duration-300"
            >
              Register
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center text-center px-6">
        <div className="relative z-10 max-w-5xl mx-auto">
          <h1 className="text-6xl md:text-7xl font-extrabold mb-8 leading-tight">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Smart Hiring
            </span>
            <br />
            <span className="text-gray-900">Made Simple</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto mb-12 leading-relaxed">
            A unified platform for Admins, Staff, and Students to simplify online hiring, 
            powered by AI, automation, and secure identity verification.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-6 mb-16">
            <Link
              to="/login"
              className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-2xl shadow-xl hover:shadow-purple-500/25 transform hover:scale-105 transition-all duration-300"
            >
              Get Started
            </Link>
            <Link
              to="/learn-more"
              className="px-8 py-4 bg-white text-gray-700 font-bold rounded-2xl border-2 border-gray-200 hover:border-purple-300 hover:shadow-xl transition-all duration-300"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <span className="inline-block px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 rounded-full text-sm font-semibold mb-6">
              ⚡ Powerful Features
            </span>
            <h2 className="text-5xl font-bold mb-6">
              One Platform, Multiple Roles
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Admins, Staff, and Students (Candidates) all work together in a secure, AI-driven ecosystem.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="group relative bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-gray-200 transform hover:-translate-y-2"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-5 rounded-3xl transition-opacity duration-500`}
                ></div>
                <div className="relative z-10">
                  <div className="text-5xl mb-6">{feature.icon}</div>
                  <h3 className="text-2xl font-bold mb-4 text-gray-900">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-6 mt-12">
        <div className="max-w-6xl mx-auto text-center">
          <h3 className="text-2xl font-bold mb-4">AI Interview Bot</h3>
          <p className="text-gray-400 mb-4">
            © {new Date().getFullYear()} Built for smarter hiring with ❤️
          </p>
          <div className="flex justify-center space-x-6 text-gray-400">
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <Link to="/contact" className="hover:text-white">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

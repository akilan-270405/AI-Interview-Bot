import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard.jsx";
import ResumeUpload from "./pages/ResumeUpload";
import Round1 from "./pages/Round1";
import Round2 from "./pages/Round2";
import Round3 from "./pages/Round3";
import LandingPage from "./pages/LandingPage";
import LearnMore from "./pages/LearnMore";
import Verify from "./pages/Verify";
import AdminDashboard from "./pages/AdminDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

export default function App() {
  // user logged in check
  const isAuthenticated = localStorage.getItem("token");
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-r from-indigo-50 via-white to-indigo-100">
      {/* Main Content */}
      <main className="flex-1 p-6">
        <ErrorBoundary>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/learn-more" element={<LearnMore />} />
          <Route path="/verify" element={isAuthenticated ? <Verify /> : <Navigate to="/login" />} />
          
          {/* Role-based Protected Routes */}
          <Route
            path="/admin"
            element={localStorage.getItem("role") === "admin" ? <AdminDashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/staff"
            element={localStorage.getItem("role") === "staff" ? <StaffDashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/student"
            element={localStorage.getItem("role") === "student" ? <StudentDashboard /> : <Navigate to="/login" />}
          />

          {/* General Protected Routes */}
          <Route
            path="/dashboard"
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/resume"
            element={isAuthenticated ? (localStorage.getItem("idvVerified") === "true" ? <ResumeUpload /> : <Navigate to="/verify" />) : <Navigate to="/login" />}
          />
          <Route
            path="/round1"
            element={isAuthenticated ? (localStorage.getItem("idvVerified") === "true" ? <Round1 /> : <Navigate to="/verify" />) : <Navigate to="/login" />}
          />
          <Route
            path="/round2"
            element={isAuthenticated ? (localStorage.getItem("idvVerified") === "true" ? <Round2 /> : <Navigate to="/verify" />) : <Navigate to="/login" />}
          />
          <Route
            path="/round3"
            element={isAuthenticated ? (localStorage.getItem("idvVerified") === "true" ? <Round3 /> : <Navigate to="/verify" />) : <Navigate to="/login" />}
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
        </ErrorBoundary>
        {/* Back to Home button (hidden on round pages) */}
        {!(/\/round(1|2|3)$/.test(location.pathname)) && (
          <button
            onClick={() => (window.location.href = "/")}
            className="fixed bottom-6 right-6 bg-indigo-600 text-white px-4 py-2 rounded-full shadow-lg hover:bg-indigo-700"
            aria-label="Back to Home"
          >
            ⬅ Back to Home
          </button>
        )}
      </main>
    </div>
  );
}



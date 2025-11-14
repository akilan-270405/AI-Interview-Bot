import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRole, setSelectedRole] = useState(null);

  // If already logged in, redirect based on role
  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    
    if (token && role) {
      switch (role) {
        case "admin":
          navigate("/admin");
          break;
        case "staff":
          navigate("/staff");
          break;
        case "student":
        default:
          navigate("/dashboard");
          break;
      }
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Username and password are required");
      return;
    }

    try {
      setLoading(true);
      
      // Validate credentials against sample credentials
      let isValidCredentials = false;
      let userRole = null;
      
      // Check against sample credentials
      for (const [role, credentials] of Object.entries(sampleCredentials)) {
        if (email === credentials.email && password === credentials.password) {
          isValidCredentials = true;
          userRole = role;
          break;
        }
      }
      
      if (!isValidCredentials) {
        setError("Invalid username or password. Please check your credentials.");
        setLoading(false);
        return;
      }

      // Set demo tokens and user data
      const demoTokens = {
        student: "student-demo-token",
        staff: "staff-demo-token", 
        admin: "admin-demo-token"
      };
      
      const demoUserIds = {
        student: "student-demo-id",
        staff: "staff-demo-id",
        admin: "admin-demo-id"
      };

      localStorage.setItem("token", demoTokens[userRole]);
      localStorage.setItem("role", userRole);
      localStorage.setItem("userEmail", email);
      localStorage.setItem("userId", demoUserIds[userRole]);

      // Redirect based on role
      switch (userRole) {
        case "admin":
          navigate("/admin");
          break;
        case "staff":
          navigate("/staff");
          break;
        case "student":
        default:
          navigate("/dashboard");
          break;
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Login failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Sample credentials for each role
  const sampleCredentials = {
    student: { email: 'student01', password: 'student123' },
    staff: { email: 'staff01', password: 'staff123' },
    admin: { email: 'admin01', password: 'admin123' }
  };

  // Handle role selection and auto-fill credentials
  const handleRoleSelection = (role) => {
    setSelectedRole(role);
    setError(""); // Clear any previous errors
    
    const credentials = sampleCredentials[role];
    if (credentials) {
      setEmail(credentials.email);
      setPassword(credentials.password);
    }
  };

  // Legacy function for backward compatibility (no longer used)
  const handleDemoLogin = (role) => {
    handleRoleSelection(role);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full space-y-8">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl text-white">🎯</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              AI Interview System
            </h2>
            <p className="text-gray-600">
              Select your role and sign in to continue
            </p>
          </div>

          {/* Role Selection */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">Choose Your Role</h3>
            <div className="grid grid-cols-1 gap-3">
              {/* Student Role */}
              <button
                onClick={() => handleRoleSelection('student')}
                className={`p-4 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
                  selectedRole === 'student' 
                    ? 'border-blue-500 bg-blue-50 shadow-lg' 
                    : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-xl">👨‍🎓</span>
                  </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-gray-800">Student</h4>
                    <p className="text-sm text-gray-600">Access interview rounds and results</p>
                  </div>
                </div>
              </button>

              {/* Staff Role */}
              <button
                onClick={() => handleRoleSelection('staff')}
                className={`p-4 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
                  selectedRole === 'staff' 
                    ? 'border-green-500 bg-green-50 shadow-lg' 
                    : 'border-gray-200 bg-white hover:border-green-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-xl">👨‍🏫</span>
                  </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-gray-800">Staff</h4>
                    <p className="text-sm text-gray-600">Monitor interviews and manage students</p>
                  </div>
                </div>
              </button>

              {/* Admin Role */}
              <button
                onClick={() => handleRoleSelection('admin')}
                className={`p-4 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
                  selectedRole === 'admin' 
                    ? 'border-purple-500 bg-purple-50 shadow-lg' 
                    : 'border-gray-200 bg-white hover:border-purple-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-xl">👑</span>
                  </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-gray-800">Admin</h4>
                    <p className="text-sm text-gray-600">System administration and staff management</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <input
                id="email"
                name="email"
                type="text"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="Enter your username"
              />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="Enter your password"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !selectedRole}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Sample Credentials Display */}
          {selectedRole && (
            <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
              <h4 className="text-sm font-semibold text-gray-700 mb-3 text-center">Sample Credentials</h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center p-2 bg-white rounded-lg border border-blue-200">
                  <span className="font-medium text-blue-600">👨‍🎓 Student:</span>
                  <span className="text-gray-600">student01 / student123</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-white rounded-lg border border-green-200">
                  <span className="font-medium text-green-600">👨‍🏫 Staff:</span>
                  <span className="text-gray-600">staff01 / staff123</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-white rounded-lg border border-purple-200">
                  <span className="font-medium text-purple-600">👑 Admin:</span>
                  <span className="text-gray-600">admin01 / admin123</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-3 text-center">
                Click a role above to auto-fill credentials, then click "Sign In"
              </p>
            </div>
          )}

          {/* Quick Access Buttons removed as requested */}

          {/* Links */}
          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-gray-600">
              <a
                href="/forgot-password"
                className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
              >
                Forgot your password?
              </a>
            </p>
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <a
                href="/register"
                className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
              >
                Sign up here
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

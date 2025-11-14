import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const userName = localStorage.getItem("adminEmail") || "Admin";

  const [isLoading, setIsLoading] = useState(false);
  const [staffList, setStaffList] = useState([]);
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);

  const [staffForm, setStaffForm] = useState({
    name: "",
    email: "",
    department: "",
  });

  // 🔐 Protect route: redirect if not logged in as admin
  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (!token || role !== "admin") {
      navigate("/login");
    } else {
      fetchStaff();
    }
  }, [navigate]);

  // 📌 Fetch staff list
  const fetchStaff = async () => {
    try {
      setIsLoading(true);
      const { data } = await API.get("/admin/staff");
      setStaffList(data?.staff || []);
    } catch (err) {
      console.error("Fetch staff error:", err.response?.data || err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // 🚪 Logout
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // 📝 Form input change
  const handleStaffFormChange = (e) => {
    const { name, value } = e.target;
    setStaffForm((prev) => ({ ...prev, [name]: value }));
  };

  // 📤 Submit staff form
  const handleSubmitStaff = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const { data } = await API.post("/users/onboarding/staff", staffForm);
      if (!data?.success) throw new Error(data?.error || "Failed to create staff");

      alert(data?.message || "✅ Staff created successfully!");
      setShowAddStaffModal(false);
      setStaffForm({ name: "", email: "", department: "" });
      fetchStaff(); // Refresh staff list
    } catch (err) {
      const status = err?.response?.status;
      const serverMsg = err?.response?.data?.error || err?.message || "Server error";

      if (status === 409) {
        const confirmResend = window.confirm(
          "Email already exists. Do you want to reset and resend credentials?"
        );
        if (confirmResend) {
          try {
            const { data: resend } = await API.post("/admin/resend-staff-credentials", {
              email: staffForm.email,
            });
            alert(resend?.message || "✅ Credentials resent.");
            setShowAddStaffModal(false);
            setStaffForm({ name: "", email: "", department: "" });
          } catch (e2) {
            alert(e2?.response?.data?.error || e2?.message || "Server error");
          }
        } else {
          alert(serverMsg);
        }
      } else {
        alert(serverMsg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center py-4">
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-700">Admin: {userName}</span>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Welcome, {userName}! 👨‍💼
          </h2>
          <p className="text-lg text-gray-600 mb-6">
            Manage staff and system settings from here.
          </p>
          <button
            onClick={() => setShowAddStaffModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            ➕ Add Staff
          </button>
        </div>

        {/* Staff List */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Staff Members</h3>
          {isLoading ? (
            <p className="text-gray-500">Loading staff...</p>
          ) : staffList.length === 0 ? (
            <p className="text-gray-500">No staff found.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {staffList.map((s, idx) => (
                <li key={idx} className="py-3 flex justify-between items-center">
                  <span>
                    <span className="font-medium">{s.name}</span> - {s.email} ({s.department})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      {/* Add Staff Modal */}
      {showAddStaffModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Add New Staff</h3>
            <form onSubmit={handleSubmitStaff} className="space-y-4">
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={staffForm.name}
                onChange={handleStaffFormChange}
                required
                className="w-full px-3 py-2 border rounded-lg"
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={staffForm.email}
                onChange={handleStaffFormChange}
                required
                className="w-full px-3 py-2 border rounded-lg"
              />
              <input
                type="text"
                name="department"
                placeholder="Department"
                value={staffForm.department}
                onChange={handleStaffFormChange}
                required
                className="w-full px-3 py-2 border rounded-lg"
              />
              <div className="flex space-x-3 pt-4">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg">
                  {isLoading ? "Adding..." : "Add Staff"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddStaffModal(false)}
                  className="flex-1 bg-gray-600 text-white py-2 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

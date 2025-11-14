import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";
import { motion, AnimatePresence } from "framer-motion";

export default function StaffDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAssign, setShowAssign] = useState(false);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [assignForm, setAssignForm] = useState({
    name: "",
    email: "",
    rollNo: "",
    round: "Resume",
    scheduledAt: "",
  });
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    rollNo: "",
  });

  const attendLabel = (status) => {
    const s = String(status || "").toLowerCase();
    if (["in progress", "completed", "done", "finished"].some(k => s.includes(k))) return { text: "Attended", color: "bg-emerald-100 text-emerald-700" };
    if (["pending", "not started", "assigned"].some(k => s.includes(k))) return { text: "Not Attended", color: "bg-gray-100 text-gray-700" };
    return { text: "Unknown", color: "bg-yellow-100 text-yellow-800" };
  };

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery = !q || [s.name, s.email, s.rollNo].some((v) => String(v || "").toLowerCase().includes(q));
      const matchesStatus = statusFilter === "all" || String(s.status || "").toLowerCase().includes(statusFilter);
      return matchesQuery && matchesStatus;
    });
  }, [students, query, statusFilter]);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (!(localStorage.getItem("token") && role === "staff")) {
      navigate("/login");
      return;
    }

    const controller = new AbortController();
    const fetchAssigned = async () => {
      try {
        setLoading(true);
        setError("");
        const staffId = localStorage.getItem("userId") || localStorage.getItem("staffId") || "me";
        // Expected API: GET /api/interview/assigned?staffId=<id>
        const { data } = await API.get(`/interview/assigned`, {
          params: { staffId },
          signal: controller.signal,
        });
        // Normalize to an array of { _id, name, email, rollNo, status, marks }
        const normalized = (Array.isArray(data?.students) ? data.students : data || []).map((s) => ({
          _id: s._id || s.id || s.userId || Math.random().toString(36).slice(2),
          name: s.name || s.fullName || "Unknown",
          email: s.email || s.username || "",
          rollNo: s.rollNo || s.profile?.rollNo || s.profile?.roll || "",
          status: s.status || s.interviewStatus || "Pending",
          marks: typeof s.marks === "number" ? s.marks : (s.finalScore ?? s.score ?? null),
        }));
        setStudents(normalized);
      } catch (e) {
        // If endpoint not ready, show empty state rather than crashing
        console.warn("Assigned students fetch failed:", e?.response?.data || e?.message);
        setError("");
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAssigned();
    return () => controller.abort();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const onAssignChange = (e) => {
    const { name, value } = e.target;
    setAssignForm((prev) => ({ ...prev, [name]: value }));
  };

  const onAddChange = (e) => {
    const { name, value } = e.target;
    setAddForm((prev) => ({ ...prev, [name]: value }));
  };

  const submitAssign = async (e) => {
    e.preventDefault();
    try {
      const staffId = localStorage.getItem("userId") || "me";
      const payload = { ...assignForm, staffId };
      const { data } = await API.post("/interview/assign", payload);
      if (!data?.success) throw new Error(data?.error || "Failed to assign interview");
      setShowAssign(false);
      setAssignForm({ name: "", email: "", rollNo: "", round: "Resume", scheduledAt: "" });
      // Refresh list
      const { data: refreshed } = await API.get(`/interview/assigned`, { params: { staffId } });
      const normalized = (Array.isArray(refreshed?.students) ? refreshed.students : refreshed || []).map((s) => ({
        _id: s._id || s.id || s.userId || Math.random().toString(36).slice(2),
        name: s.name || s.fullName || "Unknown",
        email: s.email || s.username || "",
        rollNo: s.rollNo || s.profile?.rollNo || s.profile?.roll || "",
        status: s.status || s.interviewStatus || "Pending",
        marks: typeof s.marks === "number" ? s.marks : (s.finalScore ?? s.score ?? null),
      }));
      setStudents(normalized);
      alert("✅ Interview assigned successfully");
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || "Failed to assign");
    }
  };

  const submitAddStudent = async (e) => {
    e.preventDefault();
    try {
      const staffId = localStorage.getItem("userId") || "me";
      const payload = { ...addForm, staffId };
      // Expected API: POST /api/interview/students
      const { data } = await API.post("/interview/students", payload);
      const created = data?.student || data;
      const newRow = {
        _id: created?._id || Math.random().toString(36).slice(2),
        name: created?.name || addForm.name,
        email: created?.email || addForm.email,
        rollNo: created?.rollNo || addForm.rollNo,
        status: created?.status || "Pending",
        marks: created?.marks ?? null,
      };
      setStudents((prev) => [newRow, ...prev]);
      setShowAddStudent(false);
      setAddForm({ name: "", email: "", rollNo: "" });
      // Optionally open assign pre-filled
      setAssignForm({ name: newRow.name, email: newRow.email, rollNo: newRow.rollNo, round: "Resume", scheduledAt: "" });
      setShowAssign(true);
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || "Failed to add student");
    }
  };

  const handleMonitor = (studentId) => {
    navigate(`/proctor/live/${encodeURIComponent(studentId)}`);
  };

  const handleLogs = (studentId) => {
    navigate(`/proctor/logs/${encodeURIComponent(studentId)}`);
  };

  const markAttended = async (studentId) => {
    try {
      await API.post(`/interview/attendance`, { studentId, attended: true });
      // Optimistic UI update
      setStudents(prev => prev.map(s => s._id === studentId ? { ...s, status: "In Progress" } : s));
    } catch (e) {
      console.warn("Attendance update failed:", e?.response?.data || e?.message);
      setStudents(prev => prev.map(s => s._id === studentId ? { ...s, status: "In Progress" } : s));
    }
  };

  return (
    <div className="min-h-[60vh] mx-auto max-w-6xl bg-white p-8 rounded-2xl shadow">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-indigo-700">Staff Dashboard</h1>
        <button onClick={logout} className="px-3 py-1 bg-gray-200 rounded">Logout</button>
      </div>

      {/* Quick actions */}
      <div className="grid md:grid-cols-2 gap-3 mb-4">
        <div className="p-4 border rounded-lg hover:shadow transition-shadow bg-gradient-to-br from-white to-indigo-50">
          <h3 className="font-semibold mb-1">Monitor Candidates</h3>
          <p className="text-sm text-gray-600 mb-2">Live proctoring with alerts</p>
          <button onClick={() => navigate('/proctor/live') } className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded">Open Monitor</button>
        </div>
        <div className="p-4 border rounded-lg hover:shadow transition-shadow bg-gradient-to-br from-white to-slate-50">
          <h3 className="font-semibold mb-1">Logs</h3>
          <p className="text-sm text-gray-600 mb-2">View proctoring and activity logs</p>
          <button onClick={() => navigate('/proctor/logs') } className="px-3 py-2 bg-gray-700 hover:bg-gray-800 text-white rounded">View Logs</button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-4">
        <div className="flex gap-2 items-center">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, roll no..."
            className="px-3 py-2 border rounded w-72"
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border rounded">
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowAddStudent(true)} className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded">Add Student</button>
          <button onClick={() => setShowAssign(true)} className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded">Assign Interview</button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse h-12 bg-gray-100 rounded" />
          ))}
        </div>
      ) : students.length === 0 ? (
        <div className="p-6 border rounded-lg bg-gray-50 text-gray-700 flex items-center justify-end">
          <button onClick={() => setShowAssign(true)} className="px-3 py-2 bg-indigo-600 text-white rounded">Assign Interview</button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-3 border">Student Name</th>
                <th className="p-3 border">Email</th>
                <th className="p-3 border">Roll No</th>
                <th className="p-3 border">Interview Status</th>
                <th className="p-3 border">Attend</th>
                <th className="p-3 border">Marks</th>
                <th className="p-3 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s) => (
                <motion.tr key={s._id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="hover:bg-gray-50">
                  <td className="p-3 border font-medium">{s.name}</td>
                  <td className="p-3 border">{s.email}</td>
                  <td className="p-3 border">{s.rollNo || "-"}</td>
                  <td className="p-3 border">{s.status}</td>
                  <td className="p-3 border">
                    {(() => { const a = attendLabel(s.status); return <span className={`px-2 py-1 rounded text-xs ${a.color}`}>{a.text}</span>; })()}
                  </td>
                  <td className="p-3 border">
                    {typeof s.marks === "number" ? (
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 bg-gray-100 rounded">
                          <div style={{ width: `${Math.min(100, Math.max(0, s.marks))}%` }} className="h-2 bg-emerald-500 rounded" />
                        </div>
                        <span className="text-sm text-gray-700">{s.marks}</span>
                      </div>
                    ) : "-"}
                  </td>
                  <td className="p-3 border space-x-2">
                    <button title="Live Monitor" onClick={() => handleMonitor(s._id)} className="px-3 py-1 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded">Monitor</button>
                    <button title="View Logs" onClick={() => handleLogs(s._id)} className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-800 text-white rounded">Logs</button>
                    <button title="Mark as attended" onClick={() => markAttended(s._id)} className="px-3 py-1 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded">Mark Attended</button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>
      )}

      <AnimatePresence>
      {showAssign && (
        <motion.div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ type: "spring", stiffness: 200, damping: 20 }} className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Assign Interview</h3>
              <button onClick={() => setShowAssign(false)} className="text-gray-600">✖</button>
            </div>
            <form onSubmit={submitAssign} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Student Name</label>
                <input name="name" value={assignForm.name} onChange={onAssignChange} className="w-full border rounded px-3 py-2" required />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Email</label>
                <input type="email" name="email" value={assignForm.email} onChange={onAssignChange} className="w-full border rounded px-3 py-2" required />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Roll No</label>
                <input name="rollNo" value={assignForm.rollNo} onChange={onAssignChange} className="w-full border rounded px-3 py-2" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Round</label>
                  <select name="round" value={assignForm.round} onChange={onAssignChange} className="w-full border rounded px-3 py-2">
                    <option>Resume</option>
                    <option>Round 1</option>
                    <option>Round 2</option>
                    <option>Round 3</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Schedule (optional)</label>
                  <input type="datetime-local" name="scheduledAt" value={assignForm.scheduledAt} onChange={onAssignChange} className="w-full border rounded px-3 py-2" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded px-4 py-2">Assign</button>
                <button type="button" onClick={() => setShowAssign(false)} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white rounded px-4 py-2">Cancel</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      <AnimatePresence>
      {showAddStudent && (
        <motion.div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ type: "spring", stiffness: 200, damping: 20 }} className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Add Student</h3>
              <button onClick={() => setShowAddStudent(false)} className="text-gray-600">✖</button>
            </div>
            <form onSubmit={submitAddStudent} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Name</label>
                <input name="name" value={addForm.name} onChange={onAddChange} className="w-full border rounded px-3 py-2" required />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Email</label>
                <input type="email" name="email" value={addForm.email} onChange={onAddChange} className="w-full border rounded px-3 py-2" required />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Roll No</label>
                <input name="rollNo" value={addForm.rollNo} onChange={onAddChange} className="w-full border rounded px-3 py-2" required />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded px-4 py-2">Add</button>
                <button type="button" onClick={() => setShowAddStudent(false)} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white rounded px-4 py-2">Cancel</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}



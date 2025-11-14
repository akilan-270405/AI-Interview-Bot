import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";

function Dashboard() {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  useEffect(() => {
    const userId = localStorage.getItem("userId") || "guest123";
    API.get(`/results/${encodeURIComponent(userId)}`)
      .then((res) => setResults(res.data))
      .catch((err) => console.error("Error fetching results:", err));
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-bold text-gray-800">🎯 AI Interview Dashboard</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div
          onClick={() => navigate("/resume")}
          className="bg-indigo-50 border border-indigo-200 p-6 rounded-xl shadow-md hover:shadow-lg cursor-pointer transition"
        >
          <h3 className="text-xl font-bold text-indigo-700 mb-2">📄 Resume Screening</h3>
          <p className="text-gray-600">Upload your resume. AI will validate against requirements.</p>
        </div>

        <div className="bg-green-50 border border-green-200 p-6 rounded-xl shadow-md opacity-70 cursor-not-allowed">
          <h3 className="text-xl font-bold text-green-700 mb-2">📝 Round 1</h3>
          <p className="text-gray-600">Aptitude & reasoning test. ⏱️ 1-hour.</p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-xl shadow-md opacity-70 cursor-not-allowed">
          <h3 className="text-xl font-bold text-yellow-700 mb-2">💻 Round 2</h3>
          <p className="text-gray-600">Domain technical interview with coding. ⏱️ 1-hour.</p>
        </div>

        <div className="bg-pink-50 border border-pink-200 p-6 rounded-xl shadow-md opacity-70 cursor-not-allowed">
          <h3 className="text-xl font-bold text-pink-700 mb-2">🗣️ Round 3</h3>
          <p className="text-gray-600">AI-powered HR interview simulation. ⏱️ 1-hour.</p>
        </div>
      </div>

      <div className="p-6 mt-8 bg-white rounded-xl shadow">
        <h1 className="text-3xl font-bold mb-4">📊 Your Results</h1>
        {results.length === 0 ? (
          <p>No results found.</p>
        ) : (
          <ul className="space-y-3">
            {results.map((r, idx) => (
              <li key={idx} className="bg-gray-50 p-4 shadow rounded-lg flex justify-between">
                <span>
                  <strong>{r.round}</strong> — Score: {r.score}
                </span>
                <span>{r.passed ? "✅ Passed" : "❌ Failed"}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-md mt-12">
        <h2 className="text-xl font-bold text-gray-800 mb-4">⚠️ Exam Rules</h2>
        <ul className="space-y-3 text-gray-700">
          <li>⏳ Each round has a <strong>1-hour time limit</strong>.</li>
          <li>🚫 Tab switching is not allowed (auto warning).</li>
          <li>👀 Unusual movements or malpractice → 2 alerts, then <strong>termination</strong>.</li>
          <li>✅ Successfully clearing all rounds → scores auto-sent to HR.</li>
        </ul>
        <center>
          <button
            onClick={() => navigate("/resume")}
            className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition"
          >
            🚀 Start Interview
          </button>
        </center>
      </div>
    </div>
  );
}

export { Dashboard };
export default Dashboard;
 
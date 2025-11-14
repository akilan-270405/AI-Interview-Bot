import React from "react";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    const keys = [
      "resumeAnalysis",
      "resumeScore",
      "quizQuestions",
      "codingQuestions",
      "round1Score",
      "round1Completed",
      "round2Score",
      "round2Completed",
      "round3Score",
      "round3Completed",
      "token",
      "userId",
    ];
    keys.forEach((k) => localStorage.removeItem(k));
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <div></div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

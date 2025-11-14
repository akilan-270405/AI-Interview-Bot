import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Verify() {
  const navigate = useNavigate();
  const [otpVerified, setOtpVerified] = useState(false);

  useEffect(() => {
    const existing = localStorage.getItem("idvVerified");
    if (existing === "true") {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleMockOtp = () => {
    setOtpVerified(true);
  };

  const handleComplete = () => {
    localStorage.setItem("idvVerified", "true");
    navigate("/dashboard");
  };

  return (
    <div className="min-h-[60vh] mx-auto max-w-xl bg-white p-8 rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-indigo-700 mb-2">Identity Verification</h1>
      <p className="text-gray-600 mb-6">Complete verification to continue to your dashboard.</p>

      <ol className="list-decimal pl-5 space-y-3 text-gray-800">
        <li>
          <div className="flex items-center justify-between">
            <span>Verify OTP (email/phone)</span>
            <button onClick={handleMockOtp} className="px-3 py-1 text-sm bg-indigo-600 text-white rounded">Mark Done</button>
          </div>
        </li>
        <li className={!otpVerified ? "opacity-50" : ""}>Upload ID (front/back) – coming soon</li>
        <li className={!otpVerified ? "opacity-50" : ""}>Selfie + liveness – coming soon</li>
      </ol>

      <button
        onClick={handleComplete}
        disabled={!otpVerified}
        className={`mt-6 w-full py-2 rounded font-semibold ${otpVerified ? "bg-green-600 text-white" : "bg-gray-300 text-gray-600 cursor-not-allowed"}`}
      >
        Continue to Dashboard
      </button>
    </div>
  );
}



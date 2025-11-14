// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

// Utils
import { requestLogger, errorLogger, logGeminiKeyStatus } from "./utils/logger.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import proctorRoutes from "./routes/proctorRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import userRoutes from "./routes/useRoutes.js";
app.use("/api/users", userRoutes);

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Connect to MongoDB
connectDB();

// Log Gemini API key
logGeminiKeyStatus();

// ✅ CORS setup
const allowedOrigins = [
  "http://localhost:5173",  // Vite dev
  process.env.CLIENT_URL    // Your deployed frontend (Netlify/Vercel)
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

// Middleware
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(requestLogger);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/proctor", proctorRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/interview", interviewRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "AI Interview Bot API is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

// Error logging
app.use(errorLogger);

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error handler:", err.message);

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      error: "File too large. Maximum size is 20MB.",
    });
  }

  res.status(500).json({ success: false, error: "Internal server error" });
});

// Start server


// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔍 Gemini health: http://localhost:${PORT}/api/resume/health/gemini`);
  console.log(`🛡️ Proctor events: POST http://localhost:${PORT}/api/proctor/events`);
});
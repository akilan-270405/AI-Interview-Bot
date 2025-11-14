import express from "express";
import multer from "multer";
import path from "path";
import { 
  uploadResume, 
  getResumeAnalysis, 
  getUserResumes, 
  deleteResume,
  geminiHealthCheck 
} from "../controllers/resumeController.js";

const router = express.Router();

// Configure multer for file uploads (memory storage - no disk writes)
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.pdf', '.doc', '.docx'];
  const fileExt = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.includes(fileExt)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, and DOCX files are allowed'), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 }
});

// Routes

// Upload resume with multer error handling (no auth)
router.post("/upload", (req, res, next) => {
  upload.single("resume")(req, res, async (err) => {
    if (err) {
      const isSize = err.code === 'LIMIT_FILE_SIZE';
      return res.status(400).json({
        success: false,
        error: isSize ? "File too large. Maximum size is 20MB." : (err.message || "Invalid file upload")
      });
    }
    return uploadResume(req, res, next);
  });
});

// Get resume analysis results (kept for compatibility)
router.get("/analysis/:resumeId", getResumeAnalysis);

// Get user's resumes (no auth as requested)
router.get("/user", getUserResumes);

// Delete resume (no auth as requested)
router.delete("/:resumeId", deleteResume);

// Health check
router.get("/health/gemini", geminiHealthCheck);

export default router;



import express from "express";
import { optionalAuth } from "../middleware/authMiddleware.js";
import { createCandidate } from "../controllers/hrController.js";
import { createStudent, listAssigned, markAttendance, assignInterview } from "../controllers/interviewController.js";

const router = express.Router();

// Admin creates candidate
router.post("/admin/candidates", optionalAuth, createCandidate);

// Staff: add student
router.post("/students", optionalAuth, createStudent);
// Staff: list assigned students
router.get("/assigned", optionalAuth, listAssigned);
// Staff: mark attendance
router.post("/attendance", optionalAuth, markAttendance);
// Staff: assign interview
router.post("/assign", optionalAuth, assignInterview);

export default router;


// server/routes/userRoutes.js
import express from "express";
import {
  addUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  resendCredentials
} from "../../controllers/userController.js";
import { createStaffByAdmin, createStudentByStaff, requestPasswordReset, confirmPasswordReset } from "../controllers/userOnboardingController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// POST /api/users - Add new user
router.post("/", addUser);

// GET /api/users - Get all users
router.get("/", getUsers);

// GET /api/users/:id - Get user by ID
router.get("/:id", getUserById);

// PUT /api/users/:id - Update user
router.put("/:id", updateUser);

// DELETE /api/users/:id - Delete user
router.delete("/:id", deleteUser);

// POST /api/users/:id/resend-credentials - Resend credentials
router.post("/:id/resend-credentials", resendCredentials);

export default router;

// Onboarding routes
// role gate helper
function requireRole(roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: "Forbidden" });
    }
    next();
  };
}

// Strict token check: authenticateToken will send recovery email to req.body.email on failure
router.post("/onboarding/staff", authenticateToken, requireRole(["admin"]), createStaffByAdmin);
router.post("/onboarding/student", authenticateToken, requireRole(["staff", "admin"]), createStudentByStaff);
router.post("/auth/password-reset", requestPasswordReset);
router.post("/auth/password-reset/confirm", confirmPasswordReset);

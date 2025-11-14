import { Router } from "express";
import { authenticateToken, optionalAuth } from "../middleware/authMiddleware.js";
import { logEvent, heartbeat, listEvents } from "../controllers/proctorController.js";

const router = Router();

router.post("/events", optionalAuth, logEvent);
router.post("/heartbeat", optionalAuth, heartbeat);
router.get("/events/:userId", authenticateToken, listEvents);

export default router;



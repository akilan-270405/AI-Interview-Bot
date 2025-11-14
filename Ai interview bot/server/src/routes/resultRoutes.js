import express from "express";
const router = express.Router();

// GET /api/results/:userId - return user's latest results (dummy for now)
router.get("/:userId", async (req, res) => {
  const { userId } = req.params;
  // In real app, fetch from DB by userId
  res.json([
    { round: "Resume", score: 82, passed: true },
    { round: "Round 1", score: 0, passed: false },
  ]);
});

export default router;

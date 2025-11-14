import express from "express";
const router = express.Router();

router.post("/upload", (req, res) => {
  // dummy response
  res.json({
    status: "Eligible",
    similarity: 0.82,
    message: "Resume matches job requirements.",
  });
});

export default router;

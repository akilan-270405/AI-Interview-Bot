const Result = require("../models/Result");

// Submit round2 code
exports.submitRound2 = async (req, res) => {
  const { code } = req.body;

  // Dummy scoring: count lines as score
  const lines = code.split("\n").length;
  const score = Math.min(lines, 20); // max 20 points

  let result = await Result.findOne({ user: req.user.id });
  if (!result) result = await Result.create({ user: req.user.id });
  result.technicalScore = score;
  await result.save();

  res.json({ message: "Technical round submitted", score });
};

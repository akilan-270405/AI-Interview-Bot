const Question = require("../models/Question");
const Result = require("../models/Result");

// Start round1 (send questions)
exports.startRound1 = async (req, res) => {
  const questions = await Question.find({ round: "round1" }).select("-answer");
  res.json({ questions });
};

// Submit round1 answers
exports.submitRound1 = async (req, res) => {
  const { answers } = req.body; // [{id, answer}]
  const questions = await Question.find({ round: "round1" });
  let score = 0;
  answers.forEach(a => {
    const q = questions.find(q => q._id.toString() === a.id.toString());
    if (q && q.answer === a.answer) score += 1;
  });

  let result = await Result.findOne({ user: req.user.id });
  if (!result) result = await Result.create({ user: req.user.id });
  result.aptitudeScore = score;
  await result.save();

  res.json({ score, total: questions.length });
};

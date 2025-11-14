const mongoose = require("mongoose");
const QuestionSchema = new mongoose.Schema({
  round: { type: String, enum: ["round1", "round2", "round3"], required: true },
  question: { type: String, required: true },
  options: [String],       // for MCQs
  answer: String,          // correct answer
});
module.exports = mongoose.model("Question", QuestionSchema);

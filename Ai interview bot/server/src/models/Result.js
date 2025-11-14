import mongoose from "mongoose";

const ResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  aptitudeScore: { type: Number, default: 0 },
  technicalScore: { type: Number, default: 0 },
  hrScore: { type: Number, default: 0 },
  finalScore: { type: Number, default: 0 },
});

export default mongoose.model("Result", ResultSchema);

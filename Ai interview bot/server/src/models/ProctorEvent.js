import mongoose from "mongoose";

const ProctorEventSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    interviewRound: { type: Number, enum: [1, 2, 3], required: true },
    type: {
      type: String,
      required: true,
      enum: [
        "tab_switch",
        "face_missing",
        "multiple_faces",
        "looking_away",
        "paste_detected",
        "code_plagiarism",
        "fast_answering",
        "device_change",
        "ip_change",
        "heartbeat",
        "other"
      ]
    },
    severity: { type: String, enum: ["info", "warning", "critical"], default: "warning" },
    metadata: { type: Object, default: {} },
    occurredAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model("ProctorEvent", ProctorEventSchema);



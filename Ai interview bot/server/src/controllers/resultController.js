import Result from "../models/Result.js";
import User from "../models/User.js";
import { sendEmail } from "../utils/email.js";

export const getResults = async (req, res) => {
  const result = await Result.findOne({ user: req.params.userId });
  if (!result) return res.status(404).json({ error: "No results found" });
  res.json(result);
};

export const sendResultsEmail = async (userId) => {
  const user = await User.findById(userId);
  const result = await Result.findOne({ user: userId });

  const hrTo = process.env.HR_EMAIL;
  if (!hrTo) throw new Error("HR_EMAIL not configured");

  await sendEmail({
    to: hrTo,
    subject: `Interview Results for ${user?.name || "Candidate"}`,
    text: `Results:\nAptitude: ${result?.aptitudeScore ?? "-"}\nTechnical: ${result?.technicalScore ?? "-"}\nHR: ${result?.hrScore ?? "-"}\nFinal Score: ${result?.finalScore ?? "-"}`,
  });
};

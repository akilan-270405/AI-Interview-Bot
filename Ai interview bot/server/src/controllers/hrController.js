import crypto from "crypto";
import User from "../models/User.js";
import { sendEmail } from "../utils/emailService.js";
import Result from "../models/Result.js";

export async function createCandidate(req, res) {
  try {
    const { name, rollNo, email } = req.body || {};
    if (!name || !rollNo || !email) {
      return res.status(400).json({ success: false, error: "name, rollNo, email required" });
    }

    const passwordPlain = crypto.randomBytes(6).toString("base64").replace(/[^a-zA-Z0-9]/g, "").slice(0, 6);

    const user = new User({ name, email, password: passwordPlain, role: 'candidate', profile: { rollNo } });
    await user.save();

    const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";
    let emailSent = true;
    try {
      await sendEmail({
        to: email,
        subject: "Your Candidate Portal Credentials",
        html: `<p>Hello ${name},</p>
               <p>Your candidate account has been created.</p>
               <p><b>Email:</b> ${email}<br/><b>Password:</b> ${passwordPlain}</p>
               <p>Login here: <a href="${portalUrl}/login">${portalUrl}/login</a></p>
               <p>Please change your password after first login.</p>`
      });
    } catch (mailErr) {
      emailSent = false;
      console.warn("Email send failed for createCandidate:", mailErr?.message || mailErr);
    }

    return res.json({ 
      success: true, 
      user: user.toJSON(),
      emailSent,
      message: emailSent ? "Student added and email sent" : "Student added, email not sent"
    });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ success: false, error: "Email already exists" });
    }
    return res.status(500).json({ success: false, error: e.message });
  }
}

// Start HR AI round (dummy question)
export const startRound3 = async (req, res) => {
  res.json({ question: "Tell us about yourself and your career goals." });
};

// Submit HR answer
export const submitRound3 = async (req, res) => {
  const { answer } = req.body;

  // Dummy scoring: 1 point if answer > 20 chars
  const score = answer.length > 20 ? 10 : 5;

  let result = await Result.findOne({ user: req.user.id });
  if (!result) result = await Result.create({ user: req.user.id });
  result.hrScore = score;

  // Final score = aptitude + technical + hr
  result.finalScore = (result.aptitudeScore || 0) + (result.technicalScore || 0) + score;
  await result.save();

  res.json({ message: "HR round submitted", score: result.finalScore });
};

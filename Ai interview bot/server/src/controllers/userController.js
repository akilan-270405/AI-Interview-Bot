import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { sendEmail } from "../utils/emailService.js";  // import your email util

// Helper: generate token compatible with authMiddleware (expects decoded.userId)
const generateToken = (id) => {
  return jwt.sign({ userId: id }, process.env.JWT_SECRET || 'fallback-secret', {
    expiresIn: "30d",
  });
};

// @desc   Register a new user
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const user = await User.create({ name, email, password });

    // Send welcome email (fire and forget, no need to block response)
    sendEmail({
      to: email,
      subject: `Welcome to Our Platform, ${name}!`,
      text: `Hi ${name},\n\nThank you for registering on our platform. We're excited to have you onboard.\n\nBest regards,\nTeam`
    }).catch(err => console.error("Failed to send welcome email:", err));

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

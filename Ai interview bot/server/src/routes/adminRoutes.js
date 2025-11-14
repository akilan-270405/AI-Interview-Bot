import express from "express";
import Staff from "../models/Staff.js"; // Mongoose model for staff
import bcrypt from "bcryptjs";

const router = express.Router();

// 📌 Get all staff
router.get("/staff", async (req, res) => {
  try {
    const staff = await Staff.find().select("-password");
    res.json({ success: true, staff });
  } catch (err) {
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// 📌 Create staff
router.post("/create-staff", async (req, res) => {
  try {
    const { name, email, department } = req.body;

    const existing = await Staff.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, error: "Staff already exists" });
    }

    const tempPassword = Math.random().toString(36).slice(-8);
    const hashed = await bcrypt.hash(tempPassword, 10);

    const staff = await Staff.create({
      name,
      email,
      department,
      password: hashed,
    });

    // TODO: send email with tempPassword
    res.json({
      success: true,
      message: "Staff created successfully",
      staff,
      emailSent: true, // update after sending email
    });
  } catch (err) {
    console.error("Create staff error:", err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// 📌 Resend credentials
router.post("/resend-staff-credentials", async (req, res) => {
  try {
    const { email } = req.body;
    const staff = await Staff.findOne({ email });
    if (!staff) return res.status(404).json({ success: false, error: "Staff not found" });

    const newPassword = Math.random().toString(36).slice(-8);
    staff.password = await bcrypt.hash(newPassword, 10);
    await staff.save();

    // TODO: send email with newPassword
    res.json({ success: true, message: "Credentials reset", emailSent: true });
  } catch (err) {
    res.status(500).json({ success: false, error: "Server error" });
  }
});

export default router;

import express from "express";
import User from "../models/User.js"; // DB model
const router = express.Router();

// 🔹 Staff Login API
router.post("/staff-login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // DB la staff user find pannurathu
    const staff = await User.findOne({ email, role: "staff" });

    if (!staff) {
      return res.json({ success: false, message: "Staff not found" });
    }

    // 🔹 Compare password
    if (staff.password !== password) {
      return res.json({ success: false, message: "Invalid password" });
    }

    // 🔹 Success response
    return res.json({
      success: true,
      token: "fake-jwt-token",
      user: { id: staff._id, name: staff.name, email: staff.email }
    });

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;

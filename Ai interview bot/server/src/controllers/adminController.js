import crypto from "crypto";
import User from "../models/User.js";
import { sendEmail } from "../utils/email.js";
import { createStaff, resendStaffCredentials } from "../controllers/adminController.js";

router.post("/staff", createStaff);
router.post("/staff/resend", resendStaffCredentials);export async function createStaff(req, res) {
  try {
    const { name, email, department } = req.body || {};
    if (!name || !email || !department) {
      return res.status(400).json({ success: false, error: "name, email, department required" });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedDept = String(department).trim();

    const passwordPlain = crypto.randomBytes(6).toString("base64").replace(/[^a-zA-Z0-9]/g, "").slice(0, 10);

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, error: "Email already exists" });
    }

    const staffUser = new User({ name, email: normalizedEmail, password: passwordPlain, role: "staff", department: normalizedDept });
    await staffUser.save();

    const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";
    let emailSent = true;
    try {
      await sendEmail({
        to: email,
        subject: "Your Staff Portal Credentials",
        html: `<p>Hello ${name},</p>
               <p>Your staff account has been created.</p>
               <p><b>Email:</b> ${email}<br/><b>Password:</b> ${passwordPlain}</p>
               <p>Login here: <a href="${portalUrl}/staff-login">${portalUrl}/staff-login</a></p>
               <p>Please change your password after first login.</p>`
      });
    } catch (mailErr) {
      emailSent = false;
      console.warn("Email send failed for createStaff:", mailErr?.message || mailErr);
    }

    return res.json({
      success: true,
      user: staffUser.toJSON(),
      emailSent,
      message: emailSent
        ? "Staff created and email sent"
        : "Staff created. Email could not be sent; please share credentials manually."
    });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}

export async function resendStaffCredentials(req, res) {
  try {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ success: false, error: "email required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const staffUser = await User.findOne({ email: normalizedEmail, role: "staff" });
    if (!staffUser) {
      return res.status(404).json({ success: false, error: "Staff not found" });
    }

    // Generate a new temporary password and update
    const passwordPlain = crypto.randomBytes(6).toString("base64").replace(/[^a-zA-Z0-9]/g, "").slice(0, 10);
    staffUser.password = passwordPlain;
    await staffUser.save();

    const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";
    let emailSent = true;
    try {
      await sendEmail({
        to: normalizedEmail,
        subject: "Your Staff Portal Credentials (Reset)",
        html: `<p>Hello ${staffUser.name || "Staff"},</p>
               <p>Your staff credentials have been reset.</p>
               <p><b>Email:</b> ${normalizedEmail}<br/><b>New Password:</b> ${passwordPlain}</p>
               <p>Login here: <a href="${portalUrl}/staff-login">${portalUrl}/staff-login</a></p>
               <p>Please change your password after first login.</p>`
      });
    } catch (mailErr) {
      emailSent = false;
      console.warn("Email send failed for resendStaffCredentials:", mailErr?.message || mailErr);
    }

    return res.json({
      success: true,
      user: staffUser.toJSON(),
      emailSent,
      message: emailSent
        ? "Credentials reset and email sent"
        : "Credentials reset. Email could not be sent; share credentials manually."
    });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}



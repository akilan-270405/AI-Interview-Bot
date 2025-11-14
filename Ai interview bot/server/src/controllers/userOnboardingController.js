import crypto from "crypto";
import User from "../models/User.js";
import { sendEmail } from "../utils/emailService.js";
import { generateUserId, generateTempPassword, isValidEmail, maskEmail } from "../utils/credentialUtils.js";

function auditLogSafe(message, meta = {}) {
  // Ensure sensitive values are masked
  const safeMeta = { ...meta };
  if (safeMeta.email) safeMeta.email = maskEmail(safeMeta.email);
  if (safeMeta.tempPassword) safeMeta.tempPassword = "********";
  console.log(`[audit] ${message}`, safeMeta);
}

export async function createStaffByAdmin(req, res) {
  try {
    const { name, email, department } = req.body || {};
    if (!name || !email || !department) {
      return res.status(400).json({ success: false, error: "name, email, department required" });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ success: false, error: "Invalid email address" });
    }

    // Ensure unique email
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return res.status(409).json({ success: false, error: "Email already exists" });

    // Generate credentials
    const userId = generateUserId("STF");
    const tempPassword = generateTempPassword();

    // Create user
    const staff = new User({
      userId,
      name: name.trim(),
      email: normalizedEmail,
      password: tempPassword,
      role: "staff",
      department: String(department).trim(),
      mustChangePassword: true,
    });
    await staff.save();

    // Email content
    const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const loginUrl = `${portalUrl}/login`;
    const html = `
      <p>Hello ${name},</p>
      <p>Your staff account has been created. Use the credentials below to sign in:</p>
      <ul>
        <li><b>User ID:</b> ${userId}</li>
        <li><b>Email:</b> ${normalizedEmail}</li>
        <li><b>Temporary Password:</b> ${tempPassword}</li>
      </ul>
      <p>
        Login here: <a href="${loginUrl}">${loginUrl}</a><br/>
        For security, you will be asked to change your password on first login.
      </p>
      <p>
        Security tips:
        <ul>
          <li>Enable multi-factor authentication (MFA) in your profile.</li>
          <li>Do not share your credentials. This password expires after first use.</li>
        </ul>
      </p>
    `;

    let emailSent = true;
    try {
      await sendEmail({ to: normalizedEmail, subject: "Your Staff Credentials", html });
    } catch (e) {
      emailSent = false;
    }

    auditLogSafe("staff_created", { email: normalizedEmail, userId });
    return res.json({ success: true, user: staff.toJSON(), emailSent });
  } catch (e) {
    console.error("createStaffByAdmin error", e);
    return res.status(500).json({ success: false, error: e.message });
  }
}

export async function createStudentByStaff(req, res) {
  try {
    const { name, email, rollNo } = req.body || {};
    if (!name || !email || !rollNo) {
      return res.status(400).json({ success: false, error: "name, email, rollNo required" });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ success: false, error: "Invalid email address" });
    }

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return res.status(409).json({ success: false, error: "Email already exists" });

    const userId = generateUserId("STD");
    const tempPassword = generateTempPassword();

    const student = new User({
      userId,
      name: name.trim(),
      email: normalizedEmail,
      password: tempPassword,
      role: "student",
      profile: { rollNo },
      mustChangePassword: true,
    });
    await student.save();

    // Students must receive credentials (mandatory email)
    const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const loginUrl = `${portalUrl}/login`;
    const html = `
      <p>Hello ${name},</p>
      <p>Your student account has been created. Use the credentials below to sign in:</p>
      <ul>
        <li><b>User ID:</b> ${userId}</li>
        <li><b>Email:</b> ${normalizedEmail}</li>
        <li><b>Temporary Password:</b> ${tempPassword}</li>
      </ul>
      <p>
        Login here: <a href="${loginUrl}">${loginUrl}</a><br/>
        For security, you must change your password on first login.
      </p>
      <p>
        If you did not request this, contact your coordinator immediately.
      </p>
    `;

    let emailSent = true;
    try {
      await sendEmail({ to: normalizedEmail, subject: "Your Student Credentials", html });
    } catch (e) {
      emailSent = false;
    }

    auditLogSafe("student_created", { email: normalizedEmail, userId });
    return res.json({ success: true, user: student.toJSON(), emailSent });
  } catch (e) {
    console.error("createStudentByStaff error", e);
    return res.status(500).json({ success: false, error: e.message });
  }
}

// First-login password reset using token
export async function requestPasswordReset(req, res) {
  try {
    const { email } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ success: false, error: "Invalid email" });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(404).json({ success: false, error: "User not found" });

    const token = crypto.randomBytes(32).toString("hex");
    user.passwordResetToken = crypto.createHash("sha256").update(token).digest("hex");
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetUrl = `${portalUrl}/reset-password?token=${token}&email=${encodeURIComponent(normalizedEmail)}`;

    const html = `
      <p>We received a request to reset your password.</p>
      <p>Use the secure link below within 1 hour:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>If you did not request this, you can safely ignore this email.</p>
    `;
    try { await sendEmail({ to: normalizedEmail, subject: "Password Reset", html }); } catch {}

    auditLogSafe("password_reset_requested", { email: normalizedEmail });
    return res.json({ success: true, message: "Reset link sent if the email exists" });
  } catch (e) {
    console.error("requestPasswordReset error", e);
    return res.status(500).json({ success: false, error: e.message });
  }
}

export async function confirmPasswordReset(req, res) {
  try {
    const { token, email, newPassword } = req.body || {};
    if (!token || !newPassword) {
      return res.status(400).json({ success: false, error: "token and newPassword required" });
    }
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const tokenHash = crypto.createHash("sha256").update(String(token)).digest("hex");

    const user = await User.findOne({ email: normalizedEmail, passwordResetToken: tokenHash, passwordResetExpires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ success: false, error: "Invalid or expired token" });

    user.password = newPassword;
    user.mustChangePassword = false;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    auditLogSafe("password_reset_confirmed", { email: normalizedEmail });
    return res.json({ success: true });
  } catch (e) {
    console.error("confirmPasswordReset error", e);
    return res.status(500).json({ success: false, error: e.message });
  }
}



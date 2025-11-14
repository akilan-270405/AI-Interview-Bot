import crypto from "crypto";
import User from "../models/User.js";
import { sendEmail } from "../utils/emailService.js";

export async function createStudent(req, res) {
  try {
    const { name, email, rollNo, staffId } = req.body || {};
    if (!name || !email || !rollNo) {
      return res.status(400).json({ success: false, error: "name, email, rollNo required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail, role: { $in: ["candidate", "student"] } });
    if (existing) return res.status(409).json({ success: false, error: "Email already exists" });

    const passwordPlain = crypto.randomBytes(6).toString("base64").replace(/[^a-zA-Z0-9]/g, "").slice(0, 6);

    const student = new User({
      name,
      email: normalizedEmail,
      password: passwordPlain,
      role: "candidate",
      profile: { rollNo, assignedStaff: staffId || undefined }
    });
    await student.save();

    // Staff cannot send emails - only admin can
    return res.json({
      success: true,
      student: student.toJSON(),
      emailSent: false,
      message: "Student added (staff cannot send emails)"
    });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}

export async function listAssigned(req, res) {
  try {
    const { staffId } = req.query || {};
    const filter = { role: "candidate" };
    if (staffId) filter["profile.assignedStaff"] = staffId;
    const students = await User.find(filter).select("name email profile.rollNo profile.assignedStaff");
    const shaped = students.map(s => ({
      _id: s._id,
      name: s.name,
      email: s.email,
      rollNo: s.profile?.rollNo,
      status: "Pending",
      marks: null
    }));
    return res.json({ success: true, students: shaped });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}

export async function markAttendance(req, res) {
  try {
    const { studentId, attended } = req.body || {};
    if (!studentId) return res.status(400).json({ success: false, error: "studentId required" });
    // For demo, we don't persist; real impl would update a field
    return res.json({ success: true, attended: Boolean(attended) });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}

export async function assignInterview(req, res) {
  try {
    const { name, email, rollNo, round, scheduledAt, staffId } = req.body || {};
    if (!email && !rollNo) {
      return res.status(400).json({ success: false, error: "email or rollNo required" });
    }

    const emailNorm = email ? String(email).trim().toLowerCase() : undefined;
    const query = emailNorm ? { email: emailNorm } : { 'profile.rollNo': rollNo };

    let student = await User.findOne({ ...query, role: 'candidate' });
    if (!student) {
      if (!name || !emailNorm || !rollNo) {
        return res.status(404).json({ success: false, error: "Student not found. Provide name, email, rollNo to create." });
      }
      const passwordPlain = crypto.randomBytes(6).toString("base64").replace(/[^a-zA-Z0-9]/g, "").slice(0, 6);
      student = new User({ name, email: emailNorm, password: passwordPlain, role: 'candidate', profile: { rollNo } });
    }

    student.profile = {
      ...(student.profile || {}),
      assignedStaff: staffId || student.profile?.assignedStaff,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : student.profile?.scheduledAt,
      assignedRound: round || student.profile?.assignedRound,
    };
    await student.save();

    return res.json({ success: true, student: student.toJSON(), message: 'Interview assigned' });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}


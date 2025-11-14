import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

let transporter;

function getTransporter() {
  if (transporter) return transporter;
  const host = process.env.EMAIL_HOST || "smtp.gmail.com";
  const port = Number(process.env.EMAIL_PORT || 587);
  const secure = String(process.env.EMAIL_SECURE || "false").toLowerCase() === "true" || port === 465;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
  return transporter;
}

export async function sendMail(to, subject, body) {
  try {
    const tx = getTransporter();
    const from = process.env.MAIL_FROM || process.env.EMAIL_USER || "no-reply@example.com";
    const info = await tx.sendMail({ from, to, subject, text: body });
    console.log(`[mail] Sent to ${to}: ${info.messageId}`);
    return true;
  } catch (err) {
    console.error("[mail] Send error:", err?.message || err);
    return false;
  }
}

export default { sendMail };



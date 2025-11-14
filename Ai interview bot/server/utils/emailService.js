import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

let transporter = null;

function getEmailConfig() {
  return {
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: parseInt(process.env.EMAIL_PORT) || 465,
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
    secure: process.env.EMAIL_PORT === "465" || process.env.EMAIL_SECURE === "true",
    from: process.env.MAIL_FROM || process.env.EMAIL_USER || "no-reply@example.com"
  };
}

export function initEmailTransporter() {
  if (transporter) return transporter;
  
  const { host, port, user, pass, secure } = getEmailConfig();
  
  if (!user || !pass) {
    console.warn("Email configuration missing. Email sending will be disabled.");
    return null;
  }

  transporter = nodemailer.createTransporter({
    host,
    port,
    secure,
    auth: { user, pass }
  });

  return transporter;
}

export async function sendCredentialsEmail({ to, name, email, password, role }) {
  const transporter = initEmailTransporter();
  if (!transporter) {
    throw new Error("Email service not configured");
  }

  const { from } = getEmailConfig();
  const loginUrl = process.env.CLIENT_URL || "http://localhost:3000";
  
  const subject = `Your ${role} Account Credentials`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome to the System!</h2>
      <p>Hello ${name},</p>
      <p>Your ${role} account has been created successfully.</p>
      
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
        <h3 style="color: #333; margin-top: 0;">Login Credentials:</h3>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Password:</strong> ${password}</p>
        <p><strong>Role:</strong> ${role}</p>
      </div>
      
      <p>Please login at: <a href="${loginUrl}/login" style="color: #007bff;">${loginUrl}/login</a></p>
      
      <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0; color: #856404;"><strong>Important:</strong> Please change your password after your first login for security reasons.</p>
      </div>
      
      <p>If you have any questions, please contact the administrator.</p>
      
      <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
      <p style="color: #666; font-size: 12px;">This is an automated message. Please do not reply to this email.</p>
    </div>
  `;

  const text = `
    Welcome to the System!
    
    Hello ${name},
    
    Your ${role} account has been created successfully.
    
    Login Credentials:
    Email: ${email}
    Password: ${password}
    Role: ${role}
    
    Please login at: ${loginUrl}/login
    
    Important: Please change your password after your first login for security reasons.
    
    If you have any questions, please contact the administrator.
  `;

  try {
    const result = await transporter.sendMail({
      from,
      to,
      subject,
      html,
      text
    });
    
    console.log(`Email sent successfully to ${to}:`, result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("Email sending failed:", error);
    throw new Error(`Failed to send email: ${error.message}`);
  }
}

export async function testEmailConnection() {
  const transporter = initEmailTransporter();
  if (!transporter) {
    return { success: false, error: "Email service not configured" };
  }

  try {
    await transporter.verify();
    return { success: true, message: "Email service is ready" };
  } catch (error) {
    return { success: false, error: error.message };
  }
}




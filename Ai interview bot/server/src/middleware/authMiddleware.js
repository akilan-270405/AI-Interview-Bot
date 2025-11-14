import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendEmail } from "../utils/emailService.js";

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        error: "Access token required" 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    // Debug (temporary):
    // console.log('Auth header:', authHeader);
    // console.log('Decoded:', decoded);
    const userId = decoded.userId || decoded.id; // support older tokens once
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        error: "Invalid token" 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    // If we have a prospective recipient email in body, send a recovery hint
    const candidateEmail = (req.body && req.body.email ? String(req.body.email).trim() : null);
    if (candidateEmail) {
      try {
        const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";
        const html = `<p>Your attempt to add a member failed due to an invalid or expired session.</p>
                      <p>Please re-authenticate here: <a href="${portalUrl}/login">${portalUrl}/login</a></p>
                      <p>After logging in again, retry the action.</p>`;
        await sendEmail({ to: candidateEmail, subject: "Action Required: Re-authenticate", html });
      } catch (e) {
        console.warn("Failed to send recovery email:", e?.message || e);
      }
    }
    return res.status(403).json({ success: false, error: "Invalid or expired token" });
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
      const user = await User.findById(decoded.userId).select('-password');
      if (user) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};



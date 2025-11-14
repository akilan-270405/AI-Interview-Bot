import User from "../models/User.js";
import { sendCredentialsEmail } from "../utils/emailService.js";
import crypto from "crypto";

// Generate random password
function generateRandomPassword(length = 8) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let password = "";
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

// Add new user
export const addUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    // Validation
    if (!name || !email || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and role are required"
      });
    }

    // Validate role
    if (!['admin', 'staff', 'student'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be admin, staff, or student"
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check if email already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists"
      });
    }

    // Generate random password
    const password = generateRandomPassword(8);

    // Create new user
    const newUser = new User({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role
    });

    // Save user to database
    await newUser.save();

    // Send email with credentials
    let emailSent = false;
    let emailError = null;

    try {
      await sendCredentialsEmail({
        to: normalizedEmail,
        name: name.trim(),
        email: normalizedEmail,
        password,
        role
      });
      emailSent = true;
    } catch (emailErr) {
      emailError = emailErr.message;
      console.error("Email sending failed:", emailErr);
    }

    // Prepare response
    const response = {
      success: true,
      message: emailSent 
        ? "User added successfully and credentials sent via email"
        : "User added successfully but email could not be sent",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        createdAt: newUser.createdAt
      }
    };

    // Add email error to response if email failed
    if (!emailSent && emailError) {
      response.emailError = emailError;
      response.credentials = {
        email: normalizedEmail,
        password: password
      };
    }

    res.status(201).json(response);

  } catch (error) {
    console.error("Error adding user:", error);
    
    // Handle specific MongoDB errors
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get all users
export const getUsers = async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id, { password: 0 });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, isActive } = req.body;

    const updateData = {};
    if (name) updateData.name = name.trim();
    if (email) updateData.email = email.trim().toLowerCase();
    if (role) updateData.role = role;
    if (typeof isActive === 'boolean') updateData.isActive = isActive;

    const user = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      message: "User updated successfully",
      user
    });
  } catch (error) {
    console.error("Error updating user:", error);
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Resend credentials
export const resendCredentials = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Generate new password
    const newPassword = generateRandomPassword(8);
    user.password = newPassword;
    await user.save();

    // Send email with new credentials
    let emailSent = false;
    let emailError = null;

    try {
      await sendCredentialsEmail({
        to: user.email,
        name: user.name,
        email: user.email,
        password: newPassword,
        role: user.role
      });
      emailSent = true;
    } catch (emailErr) {
      emailError = emailErr.message;
      console.error("Email sending failed:", emailErr);
    }

    const response = {
      success: true,
      message: emailSent 
        ? "New credentials sent via email"
        : "Credentials updated but email could not be sent",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };

    if (!emailSent && emailError) {
      response.emailError = emailError;
      response.credentials = {
        email: user.email,
        password: newPassword
      };
    }

    res.json(response);

  } catch (error) {
    console.error("Error resending credentials:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};




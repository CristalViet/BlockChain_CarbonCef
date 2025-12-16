import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";

export const register = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      password: hashed,
      role: role || "USER",
    });
    res
      .status(201)
      .json({ id: user._id.toString(), email: user.email, role: user.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Registration failed" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Debug logging
    console.log("Login attempt:", { email, passwordLength: password?.length });
    
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }
    
    // Case-insensitive email search
    const user = await User.findOne({ 
      email: { $regex: new RegExp(`^${email}$`, "i") } 
    });
    
    if (!user) {
      console.log("User not found:", email);
      // Check if any users exist
      const userCount = await User.countDocuments();
      console.log("Total users in database:", userCount);
      if (userCount === 0) {
        return res.status(401).json({ 
          message: "Invalid credentials. No users found. Please run seed data first." 
        });
      }
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    console.log("User found:", { email: user.email, role: user.role });
    
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      console.log("Password mismatch for:", email);
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role, email: user.email },
      env.jwtSecret,
      { expiresIn: "7d" }
    );
    
    console.log("Login successful for:", email);
    res.json({
      token,
      user: { id: user._id.toString(), email: user.email, role: user.role },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Login failed" });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      wallet: user.wallet || null,
    });
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ message: "Failed to get profile" });
  }
};

export const updateWallet = async (req, res) => {
  try {
    const { wallet } = req.body;
    const userId = req.user.userId;
    
    console.log(`[Update Wallet] Request from user ${userId}, wallet: ${wallet}`);
    
    if (!wallet) {
      return res.status(400).json({ message: "Wallet address is required" });
    }
    
    // Validate wallet address format (basic check)
    if (!/^0x[a-fA-F0-9]{40}$/.test(wallet)) {
      console.log(`[Update Wallet] Invalid wallet format: ${wallet}`);
      return res.status(400).json({ message: "Invalid wallet address format" });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      console.log(`[Update Wallet] User not found: ${userId}`);
      return res.status(404).json({ message: "User not found" });
    }
    
    console.log(`[Update Wallet] Current wallet: ${user.wallet}, New wallet: ${wallet}`);
    
    // Use findByIdAndUpdate to ensure the update is saved
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { wallet: wallet } },
      { new: true, runValidators: true }
    );
    
    if (!updatedUser) {
      console.log(`[Update Wallet] Failed to update user: ${userId}`);
      return res.status(500).json({ message: "Failed to update wallet" });
    }
    
    console.log(`[Update Wallet] Wallet updated successfully. Saved wallet: ${updatedUser.wallet}`);
    console.log(`[Update Wallet] Verifying in DB...`);
    
    // Verify the update was saved
    const verifiedUser = await User.findById(userId);
    console.log(`[Update Wallet] Verified wallet in DB: ${verifiedUser?.wallet}`);
    
    res.json({
      id: updatedUser._id.toString(),
      email: updatedUser.email,
      role: updatedUser.role,
      wallet: updatedUser.wallet,
    });
  } catch (err) {
    console.error("Update wallet error:", err);
    console.error("Update wallet error stack:", err.stack);
    res.status(500).json({ message: "Failed to update wallet" });
  }
};


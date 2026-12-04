import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { Admin } from "../models/index.js";
import { asyncHandler, requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Rate-limit login attempts (8 requests per 15 minutes) to prevent brute-force attacks.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  skip: () => process.env.NODE_ENV === "test",
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please wait 15 minutes." }
});

/**
 * POST /api/auth/login
 * Owner-only authentication; no public registration endpoint exists.
 */
router.post(
  "/login",
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD;

    // Prefer the hashed admin record stored in MongoDB, syncing from .env if missing.
    let adminDoc = await Admin.findOne({ email: normalizedEmail });

    if (!adminDoc && envEmail && envPassword && normalizedEmail === envEmail) {
      const passwordHash = envPassword.startsWith("$2")
        ? envPassword
        : await bcrypt.hash(envPassword, 10);
      adminDoc = await Admin.create({ email: envEmail, passwordHash, role: "admin" });
    }

    let validPassword = false;
    if (adminDoc) {
      validPassword = await bcrypt.compare(password, adminDoc.passwordHash);
    } else if (envEmail && envPassword && normalizedEmail === envEmail) {
      validPassword = envPassword.startsWith("$2")
        ? await bcrypt.compare(password, envPassword)
        : password === envPassword;
    }

    if (!validPassword) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: "JWT_SECRET is not configured in server/.env" });
    }

    const adminEmail = adminDoc?.email || envEmail;
    const token = jwt.sign({ email: adminEmail, role: "admin" }, secret, {
      expiresIn: "8h"
    });

    return res.json({ token, admin: { email: adminEmail } });
  })
);

/**
 * GET /api/auth/me
 * Validates the current JWT and returns admin info.
 */
router.get("/me", requireAuth, (req, res) => {
  res.json({ admin: { email: req.admin.email, role: req.admin.role } });
});

/**
 * POST /api/auth/logout
 * Stateless JWT logout acknowledgement for client session cleanup.
 */
router.post("/logout", requireAuth, (req, res) => {
  res.json({ message: "Logged out successfully" });
});

export default router;

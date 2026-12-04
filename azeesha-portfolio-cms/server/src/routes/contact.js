import express from "express";
import rateLimit from "express-rate-limit";
import nodemailer from "nodemailer";
import { Message } from "../models/index.js";
import { asyncHandler } from "../middleware/auth.js";

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  skip: () => process.env.NODE_ENV === "test",
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many messages sent. Please try again later." }
});

/**
 * POST /api/contact
 * Validates visitor input, checks the honeypot field, stores the message in MongoDB,
 * and triggers an optional SMTP email notification to the portfolio owner.
 */
router.post(
  "/",
  contactLimiter,
  asyncHandler(async (req, res) => {
    const { name, email, subject, message, website } = req.body || {};

    // Honeypot anti-spam trap: bots often fill hidden fields like "website".
    if (website) {
      return res.status(200).json({ message: "Thanks! Your message has been received." });
    }

    if (
      !name?.trim() ||
      !email?.trim() ||
      !EMAIL_REGEX.test(email.trim()) ||
      !subject?.trim() ||
      !message?.trim() ||
      message.trim().length < 10
    ) {
      return res.status(400).json({
        message: "Please provide a valid name, email, subject, and a message (min 10 characters)."
      });
    }

    await Message.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      read: false
    });

    // Send email notification when SMTP credentials are configured; do not fail saved message on mail error.
    if (
      process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.NOTIFY_EMAIL
    ) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });
        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: process.env.NOTIFY_EMAIL,
          replyTo: email.trim(),
          subject: `Portfolio message: ${subject.trim()}`,
          text: `From: ${name.trim()} <${email.trim()}>\n\n${message.trim()}`
        });
      } catch (mailErr) {
        console.warn("Email notification failed (message still saved):", mailErr.message);
      }
    }

    return res.status(201).json({ message: "Thanks! Your message has been sent." });
  })
);

export default router;

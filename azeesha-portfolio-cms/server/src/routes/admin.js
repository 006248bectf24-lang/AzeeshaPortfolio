import express from "express";
import mongoose from "mongoose";
import {
  Blog,
  Education,
  Experience,
  Message,
  Project,
  Skill,
  contentCollections
} from "../models/index.js";
import { asyncHandler, requireAuth } from "../middleware/auth.js";
import { sendEmail } from "../utils/mailer.js";

const router = express.Router();

// All admin routes require a valid JWT token.
router.use(requireAuth);

const slugify = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const stripSystemFields = (payload = {}) => {
  const { _id, createdAt, updatedAt, __v, ...rest } = payload;
  return rest;
};

/**
 * GET /api/admin/overview
 * Dashboard summary: counts across collections plus recent activity.
 * Registered before /:type so Express does not treat "overview" as a collection name.
 */
router.get(
  "/overview",
  asyncHandler(async (req, res) => {
    const [
      totalProjects,
      publishedProjects,
      totalSkills,
      totalExperience,
      totalEducation,
      totalBlogs,
      totalMessages,
      unreadMessages,
      recentProjects,
      recentMessages,
      recentBlogs
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ published: { $ne: false } }),
      Skill.countDocuments(),
      Experience.countDocuments(),
      Education.countDocuments(),
      Blog.countDocuments(),
      Message.countDocuments(),
      Message.countDocuments({ read: false }),
      Project.find().sort({ updatedAt: -1 }).limit(3).select("title category published updatedAt"),
      Message.find().sort({ createdAt: -1 }).limit(3).select("name subject read createdAt"),
      Blog.find().sort({ updatedAt: -1 }).limit(2).select("title published updatedAt")
    ]);

    const recentActivity = [
      ...recentProjects.map((p) => ({
        id: p._id,
        kind: "Project",
        label: p.title,
        meta: p.published === false ? "Draft" : "Published",
        at: p.updatedAt
      })),
      ...recentMessages.map((m) => ({
        id: m._id,
        kind: "Message",
        label: `${m.name}: ${m.subject}`,
        meta: m.read ? "Read" : "Unread",
        at: m.createdAt
      })),
      ...recentBlogs.map((b) => ({
        id: b._id,
        kind: "Blog",
        label: b.title,
        meta: b.published ? "Published" : "Draft",
        at: b.updatedAt
      }))
    ]
      .sort((a, b) => new Date(b.at) - new Date(a.at))
      .slice(0, 6);

    res.json({
      counts: {
        projects: totalProjects,
        publishedProjects,
        skills: totalSkills,
        experience: totalExperience,
        education: totalEducation,
        blogs: totalBlogs,
        messages: totalMessages,
        unreadMessages
      },
      recentActivity
    });
  })
);

/**
 * GET /api/admin/messages
 * Lists all contact form messages for the admin inbox.
 * Registered before /:type so "messages" is never shadowed by /:type.
 */
router.get(
  "/messages",
  asyncHandler(async (req, res) => {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json(messages);
  })
);

/**
 * PATCH /api/admin/messages/:id/read
 * Marks an inbox message as read or unread.
 */
router.patch(
  "/messages/:id/read",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid message ID" });
    }
    const read = req.body?.read !== undefined ? Boolean(req.body.read) : true;
    const msg = await Message.findByIdAndUpdate(
      req.params.id,
      { read },
      { new: true }
    );
    if (!msg) {
      return res.status(404).json({ message: "Message not found" });
    }
    return res.json(msg);
  })
);

/**
 * POST /api/admin/messages/:id/reply
 * Sends an email reply from the admin dashboard to the visitor's email address
 * and stores the reply record on the message document.
 */
router.post(
  "/messages/:id/reply",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid message ID" });
    }
    const replyText = String(req.body?.replyText || "").trim();
    if (!replyText) {
      return res.status(400).json({ message: "Reply message cannot be empty" });
    }

    const msg = await Message.findOne({ _id: req.params.id });
    if (!msg) {
      return res.status(404).json({ message: "Message not found" });
    }

    try {
      await sendEmail({
        to: msg.email,
        subject: `Re: ${msg.subject}`,
        text: `Hi ${msg.name},\n\n${replyText}\n\nBest regards,\nAzeesha Naveed`
      });
    } catch (mailErr) {
      const status = mailErr.statusCode || 502;
      return res.status(status).json({
        message:
          mailErr.statusCode === 503
            ? mailErr.message
            : `Failed to send email reply: ${mailErr.message}`
      });
    }

    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      { read: true, replyText, repliedAt: new Date() },
      { new: true }
    );
    return res.json({ message: "Reply sent successfully", data: updated });
  })
);

/**
 * DELETE /api/admin/messages/:id
 * Deletes a contact form message.
 */
router.delete(
  "/messages/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid message ID" });
    }
    const deleted = await Message.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Message not found" });
    }
    return res.json({ message: "Deleted" });
  })
);

/**
 * POST /api/admin/upload
 * Validates an uploaded base64 image data URI for project covers or screenshots.
 */
router.post(
  "/upload",
  asyncHandler(async (req, res) => {
    const { image } = req.body || {};
    if (!image || typeof image !== "string") {
      return res.status(400).json({ message: "No image data provided" });
    }
    const validMime = /^data:image\/(png|jpeg|jpg|webp|gif);base64,/.test(image);
    if (!validMime) {
      return res.status(400).json({ message: "Unsupported image format. Use PNG, JPG, WEBP, or GIF." });
    }
    if (image.length > 2_000_000) {
      return res.status(400).json({ message: "Image is too large. Please upload an image under 1.5MB." });
    }
    return res.status(201).json({ url: image });
  })
);

/**
 * GET /api/admin/:type
 * Lists all items (published and drafts) for a content collection.
 */
router.get(
  "/:type",
  asyncHandler(async (req, res) => {
    const Model = contentCollections[req.params.type];
    if (!Model) {
      return res.status(404).json({ message: "Unknown content type" });
    }
    const items = await Model.find().sort({ createdAt: -1 });
    return res.json(items);
  })
);

/**
 * POST /api/admin/:type
 * Creates a new content document.
 */
router.post(
  "/:type",
  asyncHandler(async (req, res) => {
    const Model = contentCollections[req.params.type];
    if (!Model) {
      return res.status(404).json({ message: "Unknown content type" });
    }
    const data = stripSystemFields(req.body);
    if (req.params.type === "blogs" && !data.slug && data.title) {
      data.slug = slugify(data.title);
    }
    const item = await Model.create(data);
    return res.status(201).json(item);
  })
);

/**
 * PUT /api/admin/:type/:id
 * Updates an existing content document safely.
 */
router.put(
  "/:type/:id",
  asyncHandler(async (req, res) => {
    const Model = contentCollections[req.params.type];
    if (!Model) {
      return res.status(404).json({ message: "Unknown content type" });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid item ID" });
    }
    const data = stripSystemFields(req.body);
    if (req.params.type === "blogs" && !data.slug && data.title) {
      data.slug = slugify(data.title);
    }
    const item = await Model.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true
    });
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }
    return res.json(item);
  })
);

/**
 * DELETE /api/admin/:type/:id
 * Deletes a content document.
 */
router.delete(
  "/:type/:id",
  asyncHandler(async (req, res) => {
    const Model = contentCollections[req.params.type];
    if (!Model) {
      return res.status(404).json({ message: "Unknown content type" });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid item ID" });
    }
    const deleted = await Model.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Item not found" });
    }
    return res.json({ message: "Deleted" });
  })
);

export default router;

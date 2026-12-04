import express from "express";
import mongoose from "mongoose";
import { Blog, Project, contentCollections } from "../models/index.js";
import { asyncHandler } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/content/projects/:id
 * Returns a single published project by MongoDB ObjectId for the Project Details page.
 */
router.get(
  "/projects/:id",
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const project = await Project.findOne({
      _id: req.params.id,
      published: { $ne: false }
    });
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    return res.json(project);
  })
);

/**
 * GET /api/content/blogs/:slug
 * Returns a single published blog post by slug or ObjectId.
 */
router.get(
  "/blogs/:slug",
  asyncHandler(async (req, res) => {
    const query = mongoose.isValidObjectId(req.params.slug)
      ? { _id: req.params.slug, published: true }
      : { slug: req.params.slug.toLowerCase(), published: true };

    const post = await Blog.findOne(query);
    if (!post) {
      return res.status(404).json({ message: "Blog post not found" });
    }
    return res.json(post);
  })
);

/**
 * GET /api/content/:type
 * Returns only published items for public portfolio pages.
 * Supports optional ?category= and ?tech= filters for projects.
 */
router.get(
  "/:type",
  asyncHandler(async (req, res) => {
    const Model = contentCollections[req.params.type];
    if (!Model) {
      return res.status(404).json({ message: "Unknown content type" });
    }

    const filter =
      req.params.type === "blogs" ? { published: true } : { published: { $ne: false } };

    if (req.params.type === "projects") {
      if (req.query.category && req.query.category !== "All") {
        filter.category = req.query.category;
      }
      if (req.query.tech) {
        filter.stack = { $regex: new RegExp(String(req.query.tech), "i") };
      }
    }

    const items = await Model.find(filter).sort({ createdAt: -1 });
    return res.json(items);
  })
);

export default router;

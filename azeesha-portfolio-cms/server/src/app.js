import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.js";
import contentRoutes from "./routes/content.js";
import adminRoutes from "./routes/admin.js";
import contactRoutes from "./routes/contact.js";

/**
 * Creates the configured Express application without binding a port
 * so both server.js and automated API tests can share the same app instance.
 */
export function createApp() {
  const app = express();

  // Trust reverse proxy headers (Vercel / Render) so express-rate-limit identifies client IPs safely.
  app.set("trust proxy", 1);

  const rawClientUrl = process.env.CLIENT_URL?.trim();
  const allowedOrigins = rawClientUrl
    ? rawClientUrl
        .split(",")
        .map((u) => u.trim().replace(/\/+$/, ""))
        .filter(Boolean)
    : ["http://localhost:5173"];

  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins.includes("*") ? "*" : allowedOrigins
    })
  );
  app.use(express.json({ limit: "3mb" }));

  // Root endpoint so opening the deployed API URL directly shows status instead of 404
  app.get("/", (req, res) => {
    res.json({
      status: "ok",
      service: "Azeesha Portfolio API",
      health: "/api/health",
      docs: "/api/docs"
    });
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "Azeesha Portfolio API" });
  });

  // Machine-readable API documentation endpoint
  app.get("/api/docs", (req, res) => {
    res.json({
      service: "Azeesha Portfolio CMS API",
      version: "1.0.0",
      endpoints: [
        { method: "GET", path: "/api/health", auth: false, description: "API health check" },
        { method: "POST", path: "/api/auth/login", auth: false, description: "Owner admin login (JWT)" },
        { method: "GET", path: "/api/auth/me", auth: true, description: "Verify current admin session" },
        { method: "POST", path: "/api/auth/logout", auth: true, description: "Admin logout" },
        { method: "GET", path: "/api/content/:type", auth: false, description: "Public published content (projects, skills, experience, education, blogs)" },
        { method: "GET", path: "/api/content/projects/:id", auth: false, description: "Single published project details" },
        { method: "GET", path: "/api/content/blogs/:slug", auth: false, description: "Single published blog post" },
        { method: "POST", path: "/api/contact", auth: false, description: "Submit contact form message" },
        { method: "GET", path: "/api/admin/overview", auth: true, description: "Admin dashboard counts and recent activity" },
        { method: "GET", path: "/api/admin/:type", auth: true, description: "List all content items for admin" },
        { method: "POST", path: "/api/admin/:type", auth: true, description: "Create content item" },
        { method: "PUT", path: "/api/admin/:type/:id", auth: true, description: "Update content item" },
        { method: "DELETE", path: "/api/admin/:type/:id", auth: true, description: "Delete content item" },
        { method: "POST", path: "/api/admin/upload", auth: true, description: "Validate and store project image data URI" },
        { method: "GET", path: "/api/admin/messages", auth: true, description: "List contact inbox messages" },
        { method: "PATCH", path: "/api/admin/messages/:id/read", auth: true, description: "Toggle message read status" },
        { method: "POST", path: "/api/admin/messages/:id/reply", auth: true, description: "Reply to visitor message via email" },
        { method: "DELETE", path: "/api/admin/messages/:id", auth: true, description: "Delete contact message" }
      ]
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/content", contentRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/contact", contactRoutes);

  // Global error handler
  app.use((err, req, res, next) => {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ message: err.message });
    }
    if (err.code === 11000) {
      return res.status(409).json({ message: "An item with that unique identifier already exists." });
    }
    console.error(err);
    return res.status(500).json({ message: err.message || "Server error" });
  });

  return app;
}

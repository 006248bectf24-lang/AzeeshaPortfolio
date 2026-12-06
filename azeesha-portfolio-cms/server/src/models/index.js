import mongoose from "mongoose";

/**
 * Admin account schema so the hashed owner password is stored in MongoDB.
 */
const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, default: "admin" }
  },
  { timestamps: true }
);

/**
 * Portfolio project schema supporting cover image, screenshots, challenges solved, and publish state.
 */
const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, default: "Full Stack", trim: true },
    description: { type: String, required: true, trim: true },
    challenges: { type: String, default: "", trim: true },
    stack: { type: [String], default: [] },
    image: { type: String, default: "" },
    screenshots: { type: [String], default: [] },
    live: { type: String, default: "", trim: true },
    github: { type: String, default: "", trim: true },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const skillSchema = new mongoose.Schema(
  {
    group: { type: String, required: true, trim: true },
    items: { type: [String], default: [] },
    published: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const experienceSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    period: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    published: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    period: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    published: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, default: "", trim: true },
    content: { type: String, required: true },
    tags: { type: [String], default: [] },
    published: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false },
    replyText: { type: String, default: "", trim: true },
    repliedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export const Admin = mongoose.models.Admin || mongoose.model("Admin", adminSchema);
export const Project = mongoose.models.Project || mongoose.model("Project", projectSchema);
export const Skill = mongoose.models.Skill || mongoose.model("Skill", skillSchema);
export const Experience = mongoose.models.Experience || mongoose.model("Experience", experienceSchema);
export const Education = mongoose.models.Education || mongoose.model("Education", educationSchema);
export const Blog = mongoose.models.Blog || mongoose.model("Blog", blogSchema);
export const Message = mongoose.models.Message || mongoose.model("Message", messageSchema);

export const contentCollections = {
  projects: Project,
  skills: Skill,
  experience: Experience,
  education: Education,
  blogs: Blog
};

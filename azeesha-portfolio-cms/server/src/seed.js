import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import {
  Admin,
  Blog,
  Education,
  Experience,
  Project,
  Skill
} from "./models/index.js";

export const starterProjects = [
  {
    title: "Smart Travel Planner",
    category: "Full Stack",
    description:
      "A travel planning platform that creates day-wise itineraries, tracks budgets, and helps organize trips with an AI-powered assistant.",
    challenges:
      "Structuring prompt responses from Gemini AI into consistent day-by-day itinerary objects while keeping budget calculations synchronized across edits.",
    stack: ["React", "Node.js", "Express", "MongoDB", "Gemini AI"],
    live: "https://smart-travel-planner-256b.vercel.app",
    github: "https://github.com/006248bectf24-lang/Smart-Travel-Planner",
    featured: true,
    published: true
  },
  {
    title: "SmartShop — E-commerce Website",
    category: "Frontend",
    description:
      "An online shopping experience featuring product listings, cart management, wishlist, checkout flow, and contact functionality.",
    challenges:
      "Persisting cart and wishlist states cleanly across sessions while maintaining a responsive product grid on both mobile and desktop screens.",
    stack: ["HTML", "CSS", "JavaScript", "Bootstrap", "APIs"],
    live: "https://006248bectf24-lang.github.io/Commerce",
    github: "https://github.com/006248bectf24-lang/Commerce",
    featured: true,
    published: true
  },
  {
    title: "AI Study Buddy",
    category: "Full Stack / AI",
    description:
      "An AI-powered study companion for generating concise summaries, flashcards, and practice quizzes from learning material.",
    challenges:
      "Handling varied study note lengths cleanly and rendering interactive flashcard/quiz views without cluttering the study workspace.",
    stack: ["React", "Node.js", "Express", "MongoDB", "Gemini"],
    github: "https://github.com/006248bectf24-lang/AI-Study-Buddy",
    featured: true,
    published: true
  }
];

export const starterSkills = [
  {
    group: "Frontend",
    items: ["HTML5", "CSS3", "JavaScript", "React", "Bootstrap", "Tailwind CSS"],
    published: true
  },
  {
    group: "Backend",
    items: ["Node.js", "Express.js", "REST APIs", "JWT Auth"],
    published: true
  },
  {
    group: "Database & Tools",
    items: ["MongoDB", "MongoDB Atlas", "Git", "GitHub", "Qt Creator"],
    published: true
  },
  {
    group: "Programming",
    items: ["C++", "Python", "MATLAB"],
    published: true
  }
];

export const starterExperience = [
  {
    role: "Full Stack Web Development Intern",
    company: "IT-Simplera Solutions",
    period: "2026 · Ongoing",
    description:
      "Building full-stack web applications with React, Node.js, Express, and MongoDB, applying REST API design, authentication, and responsive UI best practices.",
    published: true
  }
];

export const starterEducation = [
  {
    degree: "B.E. Tech — Computer Engineering Technology",
    institution: "International Islamic University Islamabad",
    period: "2024 — 2028",
    description:
      "Focusing on software engineering, web technologies, embedded systems, and modern programming foundations.",
    published: true
  }
];

export const starterBlogs = [
  {
    title: "Building a Full-Stack Portfolio CMS with React, Express, and MongoDB",
    slug: "building-full-stack-portfolio-cms",
    excerpt:
      "How I structured a dynamic portfolio website backed by a REST API, JWT admin authentication, and MongoDB Atlas.",
    content: `# Why Build a CMS Instead of a Static Portfolio?\n\nA static portfolio requires editing source code and redeploying every time you finish a new project. By adding an **Admin CMS** backed by Express and MongoDB Atlas, every project, skill, experience entry, and blog post lives in the database.\n\n## Key Architecture Decisions\n\n- **Protected Admin Routes**: JWT authentication ensures only the portfolio owner can create, update, or publish content.\n- **Validation & Security**: Helmet headers, rate-limited login and contact routes, and honeypot spam protection.\n- **Responsive Dark/Light UI**: Persisted user theme preferences and clean component separation.`,
    tags: ["React", "Node.js", "MongoDB", "CMS"],
    published: true
  }
];

/**
 * Ensures the owner admin account is stored in MongoDB with a bcrypt password hash
 * and populates starter portfolio records only if the database is currently empty.
 */
export async function ensureAdminAndSeed() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    const existingAdmin = await Admin.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const passwordHash = adminPassword.startsWith("$2")
        ? adminPassword
        : await bcrypt.hash(adminPassword, 10);
      await Admin.create({ email: adminEmail, passwordHash, role: "admin" });
    }
  }

  const [pCount, sCount, eCount, edCount, bCount] = await Promise.all([
    Project.countDocuments(),
    Skill.countDocuments(),
    Experience.countDocuments(),
    Education.countDocuments(),
    Blog.countDocuments()
  ]);

  if (pCount === 0) await Project.insertMany(starterProjects);
  if (sCount === 0) await Skill.insertMany(starterSkills);
  if (eCount === 0) await Experience.insertMany(starterExperience);
  if (edCount === 0) await Education.insertMany(starterEducation);
  if (bCount === 0) await Blog.insertMany(starterBlogs);
}

// Allow running directly via `npm run seed`
const isDirectRun = process.argv[1]?.replace(/\\/g, "/").endsWith("/src/seed.js");
if (isDirectRun) {
  dotenv.config();
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(async () => {
      await ensureAdminAndSeed();
      console.log("Database seeded successfully.");
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err.message);
      process.exit(1);
    });
}

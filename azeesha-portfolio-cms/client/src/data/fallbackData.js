/**
 * Fallback starter portfolio data shown only when the backend API is unreachable
 * so visitors still see a graceful experience with an informative status notice.
 */
export const fallbackProjects = [
  {
    _id: "smart-travel-planner",
    title: "Smart Travel Planner",
    category: "Full Stack",
    description:
      "A travel planning platform that creates day-wise itineraries, tracks budgets, and helps organize trips with an AI-powered assistant.",
    challenges:
      "Structuring prompt responses from Gemini AI into consistent day-by-day itinerary objects while keeping budget calculations synchronized across edits.",
    stack: ["React", "Node.js", "Express", "MongoDB", "Gemini AI"],
    live: "https://smart-travel-planner-256b.vercel.app",
    github: "https://github.com/006248bectf24-lang/Smart-Travel-Planner",
    published: true
  },
  {
    _id: "smartshop-ecommerce",
    title: "SmartShop — E-commerce Website",
    category: "Frontend",
    description:
      "An online shopping experience featuring product listings, cart, wishlist, checkout flow, and contact functionality.",
    challenges:
      "Persisting cart and wishlist states cleanly across sessions while maintaining a responsive product grid on both mobile and desktop screens.",
    stack: ["HTML", "CSS", "JavaScript", "Bootstrap", "APIs"],
    live: "https://006248bectf24-lang.github.io/Commerce",
    github: "https://github.com/006248bectf24-lang/Commerce",
    published: true
  },
  {
    _id: "ai-study-buddy",
    title: "AI Study Buddy",
    category: "Full Stack / AI",
    description:
      "An AI-powered study companion for generating summaries, flashcards, and quizzes from learning material.",
    challenges:
      "Handling varied study note lengths cleanly and rendering interactive flashcard/quiz views without cluttering the study workspace.",
    stack: ["React", "Node.js", "Express", "MongoDB", "Gemini"],
    github: "https://github.com/006248bectf24-lang/AI-Study-Buddy",
    published: true
  }
];

export const fallbackSkills = [
  {
    _id: "skills-frontend",
    group: "Frontend",
    items: ["HTML5", "CSS3", "JavaScript", "React", "Bootstrap", "Tailwind CSS"]
  },
  {
    _id: "skills-backend",
    group: "Backend",
    items: ["Node.js", "Express.js", "REST APIs", "JWT Auth"]
  },
  {
    _id: "skills-db",
    group: "Database & Tools",
    items: ["MongoDB", "MongoDB Atlas", "Git", "GitHub", "Qt Creator"]
  },
  {
    _id: "skills-prog",
    group: "Programming",
    items: ["C++", "Python", "MATLAB"]
  }
];

export const fallbackExperience = [
  {
    _id: "exp-simplera",
    role: "Full Stack Web Development Intern",
    company: "IT-Simplera Solutions",
    period: "2026 · Ongoing",
    description:
      "Working on practical full-stack web development tasks, building REST APIs, databases, and responsive React interfaces in a professional environment."
  }
];

export const fallbackEducation = [
  {
    _id: "edu-iiui",
    degree: "B.E. Tech — Computer Engineering Technology",
    institution: "International Islamic University Islamabad",
    period: "2024 — 2028",
    description: "Currently enrolled — focusing on full-stack web engineering and core computing."
  }
];

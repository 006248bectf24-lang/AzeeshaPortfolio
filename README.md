# Azeesha Naveed — Personal Portfolio Website with Admin CMS (Project 03)

Full-stack personal portfolio and dynamic Content Management System (CMS) built with **React + Vite**, **Node.js**, **Express.js**, and **MongoDB Atlas** for the **IT-Simplera Solutions Full Stack Development Internship (Batch 02 — Project 03)**.

## Live Deployment

- **Live Portfolio Website:** https://azeesha-portfolio-2ix5.vercel.app/
- **Live Backend API:** https://azeesha-portfolio-571i.vercel.app/
- **API Health Check:** https://azeesha-portfolio-571i.vercel.app/api/health
- **Interactive JSON API Docs:** https://azeesha-portfolio-571i.vercel.app/api/docs
- **GitHub Repository:** https://github.com/006248bectf24-lang/AzeeshaPortfolio

---

## Key Features

### Public Portfolio
- **Hero & Personal Brand:** Name, role, tagline, availability indicator, custom monogram (`AN`), call-to-action buttons, and downloadable PDF resume (`/Azeesha_Naveed_Resume.pdf`).
- **About, Education & Experience Timeline:** Dynamically fetched from MongoDB via REST API with loading and graceful fallback error states.
- **Categorized Skills:** Organized across Frontend, Backend, Database & Tools, and Programming.
- **Filterable Projects & Case Study Pages:** Filter by category chips or search by technology stack; dedicated `/projects/:id` pages with full description, cover image, multi-screenshot gallery, challenges solved, live demo link, and GitHub repository link.
- **Markdown Blog Posts:** Published technical articles rendered at `/blog/:slug` with tags and formatted Markdown.
- **Contact Form with Spam Protection:** Client and server validation, hidden honeypot trap, rate limiting (`5` requests/hour), MongoDB inbox storage, and optional SMTP email notifications.
- **UX, Accessibility & SEO:** Persistent dark/light theme toggle, smooth scrolling, responsive mobile/tablet/desktop layout, dynamic per-route `<title>`, meta description, Open Graph & Twitter tags, `canonical` links, `robots.txt`, `sitemap.xml`, and custom 404 page.

### Admin CMS Dashboard (`/admin`)
- **Owner-Only Authentication:** Secure login (no public registration), `bcrypt` password hashing, `JWT` bearer token authentication, protected `/api/admin/*` routes, and login rate limiting (`8` attempts / 15 min).
- **Dashboard Overview:** Live counts for projects, unread/total messages, and recent activity feed.
- **Full Content Management:** Create, edit, delete, and publish/unpublish **Projects** (with cover image & up to 4 detail screenshots compressed client-side and validated via `/api/admin/upload`), **Skills**, **Experience**, **Education**, and **Markdown Blogs**.
- **Contact Inbox:** View visitor messages, mark read/unread, and delete messages.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, React Router DOM v7, Axios, Framer Motion, Lucide React, Custom CSS (Dark/Light themes)
- **Backend:** Node.js (ESM), Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `nodemailer`
- **Database:** MongoDB Atlas (`azeesha_portfolio`)
- **Deployment:** Vercel (Frontend + Serverless Express Backend)

---

## Repository Structure

```text
AzeeshaPortfolio/
├── README.md
└── azeesha-portfolio-cms/
    ├── package.json
    ├── .prettierrc
    ├── LINKEDIN_POST_DRAFT.md
    ├── client/
    │   ├── public/
    │   │   ├── Azeesha_Naveed_Resume.pdf
    │   │   ├── _redirects
    │   │   ├── robots.txt
    │   │   └── sitemap.xml
    │   ├── src/
    │   │   ├── components/   # ContactSection, Footer, MarkdownRenderer, Navbar, ProtectedRoute, SectionHead, SeoHead
    │   │   ├── context/      # AuthContext, ThemeContext
    │   │   ├── data/         # Fallback starter data
    │   │   ├── pages/        # HomePage, ProjectDetailPage, BlogDetailPage, AdminLoginPage, AdminDashboardPage, NotFoundPage
    │   │   ├── services/     # Axios API client with JWT interceptor
    │   │   ├── App.jsx
    │   │   ├── main.jsx
    │   │   └── styles.css
    │   ├── index.html
    │   ├── package.json
    │   └── vercel.json
    └── server/
        ├── src/
        │   ├── middleware/   # JWT requireAuth & asyncHandler
        │   ├── models/       # Mongoose schemas (Admin, Project, Skill, Experience, Education, Blog, Message)
        │   ├── routes/       # auth, content, admin, contact
        │   ├── app.js        # Express app, security headers, CORS, /api/docs
        │   └── seed.js       # Admin & starter portfolio seeder
        ├── tests/
        │   └── api.test.js   # Automated API endpoint test suite
        ├── package.json
        ├── server.js         # Local & Vercel serverless entrypoint
        └── vercel.json
```

---

## Setup & Running Locally

### 1. Install dependencies
```bash
cd azeesha-portfolio-cms
npm run install:all
```

### 2. Configure Environment Variables

**Backend (`azeesha-portfolio-cms/server/.env` — see `.env.example`):**
- `PORT=5000`
- `MONGODB_URI`: MongoDB Atlas connection string (`/azeesha_portfolio`)
- `JWT_SECRET`: Long random secret string
- `ADMIN_EMAIL`: Owner login email
- `ADMIN_PASSWORD`: Owner password or bcrypt hash
- `CLIENT_URL`: Comma-separated allowed frontend origins (e.g. `http://localhost:5173,https://azeesha-portfolio-2ix5.vercel.app`)
- Optional Email Notifications: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` (Gmail App Password), `NOTIFY_EMAIL`

**Frontend (`azeesha-portfolio-cms/client/.env` — see `.env.example`):**
- `VITE_API_URL=http://localhost:5000/api` (in production: `https://azeesha-portfolio-571i.vercel.app/api`)

### 3. Seed Database & Start Development Servers
```bash
npm run seed --prefix server
npm run dev
```
- Frontend: `http://localhost:5173`
- Admin Login: `http://localhost:5173/admin`
- API Health: `http://localhost:5000/api/health`
- API Docs JSON: `http://localhost:5000/api/docs`

### 4. Run Automated API Tests & Production Build
```bash
npm test --prefix server
npm run build
```

---

## API Documentation

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/` | Public | Service status & quick links |
| `GET` | `/api/health` | Public | API health check |
| `GET` | `/api/docs` | Public | Machine-readable JSON API documentation |
| `POST` | `/api/auth/login` | Public (Rate limited) | Owner admin login returning JWT |
| `GET` | `/api/auth/me` | Admin JWT | Verify current admin session |
| `POST` | `/api/auth/logout` | Admin JWT | Admin logout acknowledgement |
| `GET` | `/api/content/:type` | Public | List published items (`projects`, `skills`, `experience`, `education`, `blogs`) |
| `GET` | `/api/content/projects/:id` | Public | Single published project details |
| `GET` | `/api/content/blogs/:slug` | Public | Single published blog post |
| `POST` | `/api/contact` | Public (Rate limited) | Validate, trap spam, store message & send notification |
| `GET` | `/api/admin/overview` | Admin JWT | Dashboard counts & recent activity |
| `GET` | `/api/admin/:type` | Admin JWT | List all items including drafts |
| `POST` | `/api/admin/:type` | Admin JWT | Create content item |
| `PUT` | `/api/admin/:type/:id` | Admin JWT | Update or publish/unpublish item |
| `DELETE` | `/api/admin/:type/:id` | Admin JWT | Delete content item |
| `POST` | `/api/admin/upload` | Admin JWT | Validate & accept base64 image data URI |
| `GET` | `/api/admin/messages` | Admin JWT | List contact inbox messages |
| `PATCH` | `/api/admin/messages/:id/read` | Admin JWT | Mark message read/unread |
| `POST` | `/api/admin/messages/:id/reply` | Admin JWT | Reply to visitor message via email |
| `DELETE` | `/api/admin/messages/:id` | Admin JWT | Delete contact message |

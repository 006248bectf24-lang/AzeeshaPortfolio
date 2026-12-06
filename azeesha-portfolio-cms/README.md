# Azeesha Naveed — Personal Portfolio Website with Admin CMS (Project 03)

Full-stack personal portfolio built with **React + Vite**, **Node.js**, **Express.js**, and **MongoDB Atlas** for the **IT-Simplera Solutions Full Stack Development Internship**.

## Features
- **Public Portfolio**: Hero section, downloadable PDF Resume, About & Education, categorized Skills, Experience timeline, filterable Projects (by category & technology), dedicated **Project Details** pages (`/projects/:id`), Markdown **Blog** posts (`/blog/:slug`), Contact form, and custom 404 page.
- **Admin CMS Dashboard (`/admin`)**: Owner-only JWT authentication with bcrypt password hashing and login rate limiting; CRUD management for projects (including image upload, challenges solved, publish/unpublish), skills, experience, education, and Markdown blogs; dashboard overview stats & recent activity; contact inbox with read/unread toggle and delete.
- **Contact Form**: Client and server validation, honeypot spam field, rate limiting, MongoDB storage, and optional SMTP email notifications.
- **UX & SEO**: Persistent dark/light theme toggle, responsive layout, dynamic per-page titles & Open Graph metadata, `sitemap.xml`, and `robots.txt`.

## Project Structure
```text
azeesha-portfolio-cms/
├── client/
│   ├── public/
│   │   ├── Azeesha_Naveed_Resume.pdf
│   │   ├── _redirects
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   └── src/
│       ├── components/   # Navbar, Footer, ContactSection, ProtectedRoute, SeoHead, MarkdownRenderer
│       ├── context/      # ThemeContext, AuthContext
│       ├── data/         # Fallback starter data
│       ├── pages/        # HomePage, ProjectDetailPage, BlogDetailPage, AdminLoginPage, AdminDashboardPage, NotFoundPage
│       ├── services/     # Axios API client
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
└── server/
    ├── src/
    │   ├── middleware/   # JWT auth middleware & asyncHandler
    │   ├── models/       # Mongoose schemas (Admin, Project, Skill, Experience, Education, Blog, Message)
    │   ├── routes/       # auth, content, admin, contact routes
    │   ├── app.js        # Express app configuration & /api/docs
    │   └── seed.js       # Initial admin & starter portfolio seeder
    ├── tests/
    │   └── api.test.js   # Automated API endpoint tests
    └── server.js
```

## Setup & Running Locally

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure MongoDB Atlas & Environment Variables
1. In **MongoDB Atlas -> Security -> Network Access**, click **Add IP Address** and add your current IP (or **Allow Access From Anywhere** `0.0.0.0/0` for Render/cloud hosting).
2. Configure `server/.env` (use `server/.env.example` as reference):
   - `MONGODB_URI`: your MongoDB Atlas connection string (including database name `/azeesha_portfolio`)
   - `JWT_SECRET`: long random secret string
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD`: owner login credentials (bcrypt hash supported)
   - `CLIENT_URL=http://localhost:5173`
   - Optional SMTP: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFY_EMAIL` (use a Gmail App Password).
3. Configure `client/.env`:
   - `VITE_API_URL=http://localhost:5000/api`

### 3. Seed Database & Run App
```bash
npm run seed --prefix server
npm run dev
```
- Website: http://localhost:5173
- Admin Login: http://localhost:5173/admin
- API Health: http://localhost:5000/api/health
- API Docs JSON: http://localhost:5000/api/docs

### 4. Run Backend API Tests & Frontend Build
```bash
npm test --prefix server
npm run build
```

## API Documentation
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | API health check |
| `GET` | `/api/docs` | Public | JSON endpoint documentation |
| `POST` | `/api/auth/login` | Public (Rate limited) | Admin login returning JWT |
| `GET` | `/api/auth/me` | Admin JWT | Verify current admin session |
| `POST` | `/api/auth/logout` | Admin JWT | Admin logout |
| `GET` | `/api/content/:type` | Public | List published items (`projects`, `skills`, `experience`, `education`, `blogs`) |
| `GET` | `/api/content/projects/:id` | Public | Get single published project details |
| `GET` | `/api/content/blogs/:slug` | Public | Get single published blog post |
| `POST` | `/api/contact` | Public (Rate limited) | Submit contact form message |
| `GET` | `/api/admin/overview` | Admin JWT | Dashboard counts & recent activity |
| `GET` | `/api/admin/:type` | Admin JWT | List all items including drafts |
| `POST` | `/api/admin/:type` | Admin JWT | Create content item |
| `PUT` | `/api/admin/:type/:id` | Admin JWT | Update content item |
| `DELETE` | `/api/admin/:type/:id` | Admin JWT | Delete content item |
| `POST` | `/api/admin/upload` | Admin JWT | Validate & store project image data URI |
| `GET` | `/api/admin/messages` | Admin JWT | List contact inbox messages |
| `PATCH` | `/api/admin/messages/:id/read` | Admin JWT | Mark message read/unread |
| `DELETE` | `/api/admin/messages/:id` | Admin JWT | Delete contact message |

## Deployment
- **Live Frontend (Vercel):** https://azeesha-portfolio-2ix5.vercel.app/
  - Root directory: `azeesha-portfolio-cms/client`, build `npm run build`, output `dist`, env `VITE_API_URL=https://azeesha-portfolio-571i.vercel.app/api`.
- **Live Backend (Vercel):** https://azeesha-portfolio-571i.vercel.app/
  - Root directory: `azeesha-portfolio-cms/server`, env variables configured (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLIENT_URL=https://azeesha-portfolio-2ix5.vercel.app`, and optional `SMTP_*`).
  - MongoDB Atlas Network Access includes `0.0.0.0/0` for serverless connectivity.

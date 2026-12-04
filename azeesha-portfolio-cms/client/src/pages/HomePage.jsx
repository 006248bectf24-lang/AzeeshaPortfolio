import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  ChevronDown,
  Code2,
  ExternalLink,
  FileDown,
  Github,
  GraduationCap,
  Linkedin,
  LoaderCircle,
  Mail,
  Search,
  Sparkles,
  Terminal
} from "lucide-react";
import { motion } from "framer-motion";
import api from "../services/api";
import {
  fallbackEducation,
  fallbackExperience,
  fallbackProjects,
  fallbackSkills
} from "../data/fallbackData";
import SectionHead from "../components/SectionHead";
import ContactSection from "../components/ContactSection";
import SeoHead from "../components/SeoHead";

/**
 * Main public portfolio page loading projects, skills, experience, education,
 * and blog posts dynamically from the backend REST API.
 */
export default function HomePage() {
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [techQuery, setTechQuery] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPortfolio() {
      setLoading(true);
      setApiError("");
      try {
        const [pRes, sRes, eRes, edRes, bRes] = await Promise.all([
          api.get("/content/projects"),
          api.get("/content/skills"),
          api.get("/content/experience"),
          api.get("/content/education"),
          api.get("/content/blogs")
        ]);

        if (!active) return;

        setProjects(pRes.data.length ? pRes.data : fallbackProjects);
        setSkills(sRes.data.length ? sRes.data : fallbackSkills);
        setExperience(eRes.data.length ? eRes.data : fallbackExperience);
        setEducation(edRes.data.length ? edRes.data : fallbackEducation);
        setBlogs(bRes.data || []);
      } catch (err) {
        if (!active) return;
        setApiError(
          "Live backend API is currently unreachable — displaying cached preview data."
        );
        setProjects(fallbackProjects);
        setSkills(fallbackSkills);
        setExperience(fallbackExperience);
        setEducation(fallbackEducation);
        setBlogs([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPortfolio();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(projects.map((p) => p.category).filter(Boolean))],
    [projects]
  );

  const visibleProjects = useMemo(() => {
    const query = techQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory = categoryFilter === "All" || project.category === categoryFilter;
      const matchesTech =
        !query ||
        (project.stack || []).some((tech) => tech.toLowerCase().includes(query)) ||
        project.title?.toLowerCase().includes(query) ||
        project.category?.toLowerCase().includes(query);
      return matchesCategory && matchesTech;
    });
  }, [projects, categoryFilter, techQuery]);

  const primaryEdu = education[0] || fallbackEducation[0];

  return (
    <>
      <SeoHead />

      {/* HERO SECTION */}
      <section className="hero shell">
        <div className="hero-copy">
          <div className="availability">
            <span className="pulse" /> Currently interning <i /> Open to opportunities
          </div>
          <div className="hero-kicker">
            <Terminal size={15} /> HELLO, WORLD! I&apos;M
          </div>
          <h1>
            Azeesha
            <br />
            <span className="gradient-text">Naveed.</span>
          </h1>
          <h2>
            Full Stack Web Developer <span className="muted">/</span> Computer Engineering Technology
          </h2>
          <p className="hero-desc">
            I build modern, responsive and user-friendly web experiences — turning ideas into
            practical digital solutions through thoughtful design and code.
          </p>

          <div className="hero-buttons">
            <a className="btn btn-primary" href="#projects">
              Explore my work <ArrowUpRight size={17} />
            </a>
            <a
              className="btn btn-ghost"
              href="/Azeesha_Naveed_Resume.pdf"
              download="Azeesha_Naveed_Resume.pdf"
            >
              Resume (PDF) <FileDown size={16} />
            </a>
            <a className="btn btn-ghost" href="#contact">
              Let&apos;s connect <Mail size={16} />
            </a>
          </div>

          <div className="socials">
            <span>FIND ME ON</span>
            <a
              href="https://github.com/006248bectf24-lang"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            >
              <Github size={17} />
            </a>
            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <Linkedin size={17} />
            </a>
            <a href="mailto:azeeshanaveed299@gmail.com" aria-label="Email">
              <Mail size={17} />
            </a>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="code-window">
            <div className="window-top">
              <span />
              <span />
              <span />
              <small>developer.js</small>
            </div>
            <div className="code-lines">
              <p>
                <b>01</b> <span className="pink">const</span> developer = {"{"}
              </p>
              <p>
                <b>02</b> &nbsp; name: <span className="green">&apos;Azeesha&apos;</span>,
              </p>
              <p>
                <b>03</b> &nbsp; role: <span className="green">&apos;Full Stack Dev&apos;</span>,
              </p>
              <p>
                <b>04</b> &nbsp; learning: [
              </p>
              <p>
                <b>05</b> &nbsp;&nbsp; <span className="green">&apos;AI&apos;</span>,{" "}
                <span className="green">&apos;Web&apos;</span>,
              </p>
              <p>
                <b>06</b> &nbsp;&nbsp; <span className="green">&apos;Engineering&apos;</span>
              </p>
              <p>
                <b>07</b> &nbsp; ],
              </p>
              <p>
                <b>08</b> &nbsp; mindset: <span className="green">&apos;Build &amp; Grow&apos;</span>
              </p>
              <p>
                <b>09</b> {"}"};
              </p>
              <p className="code-cursor">
                <b>10</b> <span>▌</span>
              </p>
            </div>
            <div className="window-foot">
              <span>
                <span className="status-dot" /> All systems curious
              </span>
              <span>UTF-8&nbsp; · &nbsp;JS</span>
            </div>
          </div>

          <div className="float-card float-top">
            <Code2 size={17} />
            <span>Clean code</span>
          </div>
          <div className="float-card float-bottom">
            <Sparkles size={17} />
            <span>Creative ideas</span>
          </div>
          <div className="hero-stamp">
            BUILD
            <br /> &nbsp;WITH
            <br /> PURPOSE<span>✳</span>
          </div>
        </div>

        <a className="scroll-cue" href="#about">
          SCROLL TO EXPLORE <ChevronDown size={14} />
        </a>
      </section>

      <div className="ticker" aria-hidden="true">
        <div>
          DESIGN MINDFULLY <b>✳</b> BUILD CONSISTENTLY <b>✳</b> KEEP LEARNING <b>✳</b> SOLVE
          PROBLEMS <b>✳</b> DESIGN MINDFULLY <b>✳</b> BUILD CONSISTENTLY <b>✳</b>
        </div>
      </div>

      {apiError && (
        <div className="shell api-banner" role="status">
          <AlertTriangle size={16} />
          <span>{apiError}</span>
        </div>
      )}

      {/* ABOUT & EDUCATION */}
      <section id="about" className="section shell">
        <SectionHead
          eyebrow="01 / A LITTLE ABOUT ME"
          title="Curiosity is my starting point."
          desc="A curious engineer who loves to build, learn and make things work."
        />
        <div className="about-grid">
          <div className="about-main">
            <span className="large-quote" aria-hidden="true">
              “
            </span>
            <p className="about-lead">
              I&apos;m a Computer Engineering Technology student at{" "}
              <strong>International Islamic University Islamabad</strong> and an aspiring Full Stack
              Web Developer.
            </p>
            <p>
              I enjoy building responsive and functional web applications and applying my technical
              knowledge to real-world projects. I&apos;m passionate about programming, modern
              technologies, problem-solving and continuous learning.
            </p>
            <div className="trait-list">
              <span>Quick learner</span>
              <span>Creative thinker</span>
              <span>Problem solver</span>
              <span>Adaptable</span>
            </div>
          </div>

          <div className="info-card">
            <div className="info-card-head">
              <span className="mini-icon">
                <GraduationCap size={19} />
              </span>
              <span>EDUCATION</span>
            </div>
            <h3>{primaryEdu.degree?.split("—")[0]?.trim() || "B.E. Tech"}</h3>
            <p>{primaryEdu.degree?.split("—")[1]?.trim() || "Computer Engineering Technology"}</p>
            <strong>{primaryEdu.institution}</strong>
            <div className="info-meta">
              <span>{primaryEdu.period}</span>
              <span>Currently enrolled</span>
            </div>
            <div className="info-divider" />
            <div className="info-card-head">
              <span className="mini-icon">
                <Sparkles size={18} />
              </span>
              <span>CAREER GOAL</span>
            </div>
            <p>
              To become a skilled Full Stack Web Developer, gain industry experience, and develop
              innovative web applications.
            </p>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="section section-soft">
        <div className="shell">
          <SectionHead
            eyebrow="02 / MY TOOLKIT"
            title="Tools I like to work with."
            desc="The languages, frameworks and tools I use to take an idea from layout to a working application."
          />
          {loading ? (
            <p className="loading-note">
              <LoaderCircle className="spin" size={14} /> Loading skills…
            </p>
          ) : (
            <div className="skills-grid">
              {skills.map((group, idx) => (
                <div className="skill-card" key={group._id || group.group}>
                  <div className="skill-number">0{idx + 1}</div>
                  <h3>{group.group}</h3>
                  <div className="skill-tags">
                    {(group.items || []).map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* EXPERIENCE TIMELINE */}
      <section id="experience" className="section shell">
        <SectionHead
          eyebrow="03 / THE JOURNEY"
          title="Learning by doing."
          desc="Every opportunity is a chance to turn knowledge into experience."
        />
        {loading ? (
          <p className="loading-note">
            <LoaderCircle className="spin" size={14} /> Loading experience…
          </p>
        ) : (
          <div className="timeline">
            {experience.map((item, idx) => (
              <div className="timeline-item" key={item._id || item.role}>
                <div className="timeline-marker">
                  <Briefcase size={16} />
                </div>
                <div className="timeline-content">
                  <div className="timeline-meta">
                    {item.period}
                    <span>{idx === 0 ? "CURRENT" : "EXPERIENCE"}</span>
                  </div>
                  <h3>{item.role}</h3>
                  <h4>{item.company}</h4>
                  <p>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PROJECTS GRID WITH CATEGORY + TECH FILTER */}
      <section id="projects" className="section section-soft">
        <div className="shell">
          <SectionHead
            eyebrow="04 / SELECTED WORK"
            title="Things I've brought to life."
            desc="Personal projects built with curiosity, persistence and plenty of problem-solving."
          />

          <div className="projects-controls">
            <div className="filter-row" role="tablist" aria-label="Filter projects by category">
              {categories.map((cat) => (
                <button
                  type="button"
                  className={`filter-chip ${categoryFilter === cat ? "active" : ""}`}
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="tech-search">
              <Search size={14} />
              <input
                type="search"
                value={techQuery}
                onChange={(e) => setTechQuery(e.target.value)}
                placeholder="Filter by technology (e.g. React, MongoDB)…"
                aria-label="Filter projects by technology"
              />
            </div>
          </div>

          {loading && (
            <p className="loading-note">
              <LoaderCircle className="spin" size={14} /> Checking for latest projects…
            </p>
          )}

          <div className="projects-grid">
            {visibleProjects.map((project, idx) => (
              <motion.article
                className="project-card"
                key={project._id || project.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
              >
                <Link
                  to={`/projects/${project._id}`}
                  state={{ project }}
                  className={`project-visual visual-${idx % 4}`}
                >
                  <span className="project-index">PROJECT / {String(idx + 1).padStart(2, "0")}</span>
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={`${project.title} preview`}
                      className="project-cover-img"
                      loading="lazy"
                    />
                  ) : (
                    <div className="visual-glyph" aria-hidden="true">
                      {["✳", "⌘", "◈", "⌁"][idx % 4]}
                    </div>
                  )}
                  <span className="project-category">{project.category || "DEVELOPMENT"}</span>
                </Link>

                <div className="project-body">
                  <h3>
                    <Link to={`/projects/${project._id}`} state={{ project }}>
                      {project.title}
                    </Link>
                  </h3>
                  <p>{project.description}</p>
                  <div className="project-tags">
                    {(project.stack || []).map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                  <div className="project-links">
                    <Link to={`/projects/${project._id}`} state={{ project }}>
                      Details <ArrowUpRight size={14} />
                    </Link>
                    {project.live && (
                      <a href={project.live} target="_blank" rel="noreferrer">
                        Live demo <ExternalLink size={14} />
                      </a>
                    )}
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noreferrer">
                        Source code <Github size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {!loading && !visibleProjects.length && (
            <p className="empty-state">No projects matched your filter.</p>
          )}
        </div>
      </section>

      {/* BLOG POSTS (DYNAMIC FROM CMS) */}
      {blogs.length > 0 && (
        <section id="blog" className="section shell">
          <SectionHead
            eyebrow="05 / WRITING & NOTES"
            title="Thoughts on building for the web."
            desc="Short technical notes and learnings managed through the portfolio CMS."
          />
          <div className="blog-grid">
            {blogs.map((post) => (
              <article className="blog-card" key={post._id || post.slug}>
                <div className="blog-meta">
                  <BookOpen size={14} />
                  <span>{new Date(post.createdAt || Date.now()).toLocaleDateString()}</span>
                </div>
                <h3>{post.title}</h3>
                <p>{post.excerpt || `${post.content?.slice(0, 140)}…`}</p>
                <div className="project-tags">
                  {(post.tags || []).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <Link to={`/blog/${post.slug || post._id}`} state={{ post }} className="blog-read-link">
                  Read article <ArrowUpRight size={14} />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* EDUCATION HIGHLIGHT */}
      <section className="section shell education-strip">
        <div>
          <span className="eyebrow">ACADEMIC FOUNDATION</span>
          <h2>
            Engineering mindset.
            <br />
            <span className="gradient-text">Developer curiosity.</span>
          </h2>
        </div>
        <div className="education-detail">
          <GraduationCap size={22} />
          <div>
            <strong>{primaryEdu.degree}</strong>
            <span>
              {primaryEdu.institution} · {primaryEdu.period}
            </span>
          </div>
        </div>
      </section>

      <ContactSection />
    </>
  );
}

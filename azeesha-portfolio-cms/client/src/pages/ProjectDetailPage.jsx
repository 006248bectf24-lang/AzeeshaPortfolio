import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Github, LoaderCircle, Sparkles } from "lucide-react";
import api from "../services/api";
import { fallbackProjects } from "../data/fallbackData";
import SeoHead from "../components/SeoHead";

/**
 * Detailed view for a single portfolio project showing full description,
 * tech stack, cover/screenshots, challenges solved, and live/repository links.
 */
export default function ProjectDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [project, setProject] = useState(location.state?.project || null);
  const [loading, setLoading] = useState(!location.state?.project);
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    const localMatch = fallbackProjects.find((p) => p._id === id);

    api
      .get(`/content/projects/${id}`)
      .then((res) => {
        setProject(res.data);
        setError("");
      })
      .catch(() => {
        if (!project && localMatch) {
          setProject(localMatch);
        } else if (!project) {
          setError("Project not found.");
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="detail-page shell">
        <p className="loading-note">
          <LoaderCircle className="spin" size={16} /> Loading project details…
        </p>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="detail-page shell">
        <SeoHead title="Project Not Found — Azeesha Naveed" />
        <h1>Project not found</h1>
        <p className="muted">{error || "This project may have been unpublished or removed."}</p>
        <Link className="btn btn-primary" to="/#projects">
          <ArrowLeft size={16} /> Back to projects
        </Link>
      </main>
    );
  }

  return (
    <main className="detail-page shell">
      <SeoHead
        title={`${project.title} — Azeesha Naveed`}
        description={project.description}
      />

      <Link to="/#projects" className="back-link detail-back">
        <ArrowLeft size={15} /> Back to all projects
      </Link>

      <div className="detail-header">
        <span className="eyebrow">{project.category || "PROJECT CASE STUDY"}</span>
        <h1>{project.title}</h1>
        <p className="detail-lead">{project.description}</p>

        <div className="detail-actions">
          {project.live && (
            <a className="btn btn-primary" href={project.live} target="_blank" rel="noreferrer">
              Live Demo <ExternalLink size={16} />
            </a>
          )}
          {project.github && (
            <a className="btn btn-ghost" href={project.github} target="_blank" rel="noreferrer">
              Source Code <Github size={16} />
            </a>
          )}
        </div>
      </div>

      {project.image && (
        <div className="detail-hero-media">
          <img src={project.image} alt={`${project.title} main screenshot`} loading="lazy" />
        </div>
      )}

      <div className="detail-grid">
        <section className="info-card">
          <div className="info-card-head">
            <span className="mini-icon">
              <Sparkles size={18} />
            </span>
            <span>CHALLENGES SOLVED</span>
          </div>
          <p className="detail-copy">
            {project.challenges ||
              "Designed and implemented end-to-end architecture with responsive layouts, clean API integration, and reliable state handling."}
          </p>
        </section>

        <section className="info-card">
          <div className="info-card-head">
            <span>TECH STACK</span>
          </div>
          <div className="project-tags detail-tags">
            {(project.stack || []).map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
        </section>
      </div>

      {Array.isArray(project.screenshots) && project.screenshots.length > 0 && (
        <section className="screenshots-section">
          <h2>Screenshots</h2>
          <div className="screenshots-grid">
            {project.screenshots.map((src, index) => (
              <figure key={`${src}-${index}`} className="screenshot-frame">
                <img
                  src={src}
                  alt={`${project.title} screenshot ${index + 1}`}
                  loading="lazy"
                />
              </figure>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

import React from "react";
import { Link } from "react-router-dom";
import { Github, Linkedin, Mail } from "lucide-react";

/**
 * Site footer with social profile links and smooth scroll to top.
 */
export default function Footer() {
  const scrollToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">AN</span>
          <span>
            Azeesha<span className="brand-dot">.</span>
          </span>
        </Link>

        <span>
          Designed &amp; built with curiosity · © {new Date().getFullYear()} Azeesha Naveed
        </span>

        <div className="footer-right">
          <div className="footer-socials" aria-label="Social links">
            <a
              href="https://github.com/006248bectf24-lang"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
            >
              <Github size={15} />
            </a>
            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
            >
              <Linkedin size={15} />
            </a>
            <a href="mailto:azeeshanaveed299@gmail.com" aria-label="Email Azeesha">
              <Mail size={15} />
            </a>
          </div>
          <a href="#top" onClick={scrollToTop} className="back-top-link">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}

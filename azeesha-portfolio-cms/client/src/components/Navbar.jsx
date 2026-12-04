import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, FileDown, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const NAV_SECTIONS = ["About", "Skills", "Experience", "Projects", "Blog", "Contact"];

/**
 * Top sticky navigation bar with smooth section scrolling, resume download,
 * admin CMS link, and persistent dark/light theme toggle.
 */
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { dark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionClick = (e, section) => {
    e.preventDefault();
    setOpen(false);
    const id = section.toLowerCase();

    if (location.pathname !== "/") {
      navigate(`/#${id}`);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }

    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="nav-wrap" id="top">
      <nav className="nav shell" aria-label="Main navigation">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">AN</span>
          <span>
            Azeesha<span className="brand-dot">.</span>
          </span>
        </Link>

        <div className={`nav-links ${open ? "show" : ""}`}>
          {NAV_SECTIONS.map((item) => (
            <a
              key={item}
              href={`/#${item.toLowerCase()}`}
              onClick={(e) => handleSectionClick(e, item)}
            >
              {item}
            </a>
          ))}
          <a
            href="/Azeesha_Naveed_Resume.pdf"
            download="Azeesha_Naveed_Resume.pdf"
            className="resume-nav-link"
            onClick={() => setOpen(false)}
          >
            <FileDown size={14} /> Resume
          </a>
          <Link className="admin-link" to="/admin" onClick={() => setOpen(false)}>
            Admin <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            type="button"
            className="icon-btn mobile-menu"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
    </header>
  );
}

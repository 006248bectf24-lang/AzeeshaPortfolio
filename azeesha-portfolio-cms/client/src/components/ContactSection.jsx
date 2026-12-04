import React, { useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Github,
  Linkedin,
  LoaderCircle,
  Mail,
  Send
} from "lucide-react";
import api from "../services/api";
import SectionHead from "./SectionHead";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Public contact section with client-side validation, honeypot spam protection,
 * API submission, and clear success/error feedback.
 */
export default function ContactSection() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);

    if (!form.name.trim() || !EMAIL_PATTERN.test(form.email.trim()) || !form.subject.trim()) {
      setFeedback({ type: "error", text: "Please enter a valid name, email, and subject." });
      return;
    }

    if (form.message.trim().length < 10) {
      setFeedback({ type: "error", text: "Message must be at least 10 characters long." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/contact", form);
      setFeedback({
        type: "success",
        text: res.data?.message || "Thanks! Your message has been sent."
      });
      setForm({ name: "", email: "", subject: "", message: "", website: "" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Something went wrong. Please try again."
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="section contact-section">
      <div className="shell contact-grid">
        <div>
          <SectionHead
            eyebrow="06 / SAY HELLO"
            title={
              <>
                Have an idea?
                <br />
                Let&apos;s make it real.
              </>
            }
            desc="Have a project, an internship opportunity, or just want to say hello? I'd love to hear from you."
          />

          <div className="contact-detail">
            <Mail size={18} />
            <a href="mailto:azeeshanaveed299@gmail.com">azeeshanaveed299@gmail.com</a>
          </div>
          <div className="contact-detail">
            <span className="contact-pin" aria-hidden="true">
              ⌖
            </span>
            <span>Rawalpindi, Pakistan</span>
          </div>

          <div className="contact-social">
            <a
              href="https://github.com/006248bectf24-lang"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            >
              <Github size={18} />
            </a>
            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <Linkedin size={18} />
            </a>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <div className="form-heading">
            <span>DROP A MESSAGE</span>
            <Send size={18} />
          </div>

          <label>
            Your name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="What should I call you?"
            />
          </label>

          <label>
            Email address
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="you@example.com"
            />
          </label>

          <label>
            Subject
            <input
              name="subject"
              value={form.subject}
              onChange={handleChange}
              required
              placeholder="What's it about?"
            />
          </label>

          <label>
            Message
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              minLength={10}
              required
              placeholder="Tell me a little about it..."
              rows={4}
            />
          </label>

          {/* Honeypot field hidden from human visitors to trap automated spam bots */}
          <input
            className="honeypot"
            name="website"
            value={form.website}
            onChange={handleChange}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <button className="btn btn-primary submit-btn" type="submit" disabled={submitting}>
            {submitting ? "Sending…" : "Send message"}{" "}
            {submitting ? <LoaderCircle className="spin" size={17} /> : <ArrowUpRight size={17} />}
          </button>

          {feedback && (
            <p
              className={feedback.type === "success" ? "success-msg" : "error-msg form-feedback"}
              role="status"
            >
              {feedback.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              <span>{feedback.text}</span>
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

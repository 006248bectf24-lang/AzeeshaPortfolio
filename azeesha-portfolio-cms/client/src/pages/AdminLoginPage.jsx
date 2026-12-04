import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import SeoHead from "../components/SeoHead";

/**
 * Owner-only Admin Login page (no public registration allowed).
 */
export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/admin/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to login");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-bg">
      <SeoHead title="Admin Login — Azeesha Naveed" />
      <form className="login-card" onSubmit={handleSubmit}>
        <Link to="/" className="back-link">
          ← Back to portfolio
        </Link>
        <div className="login-mark">AN</div>
        <span className="eyebrow">PRIVATE ACCESS</span>
        <h1>Welcome back.</h1>
        <p>Sign in to manage your portfolio content.</p>

        <label>
          Admin email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="006248bectf24@student.iiu.edu.pk"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Your password"
          />
        </label>

        {error && <p className="error-msg">{error}</p>}

        <button className="btn btn-primary submit-btn" type="submit" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in"}{" "}
          {submitting ? <LoaderCircle className="spin" size={17} /> : <ArrowUpRight size={17} />}
        </button>

        <small>Owner-only CMS authentication protected with bcrypt &amp; JWT.</small>
      </form>
    </main>
  );
}

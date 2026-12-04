import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import api from "../services/api";
import MarkdownRenderer from "../components/MarkdownRenderer";
import SeoHead from "../components/SeoHead";

/**
 * Displays a single published Markdown blog post.
 */
export default function BlogDetailPage() {
  const { slug } = useParams();
  const location = useLocation();
  const [post, setPost] = useState(location.state?.post || null);
  const [loading, setLoading] = useState(!location.state?.post);
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    api
      .get(`/content/blogs/${slug}`)
      .then((res) => {
        setPost(res.data);
        setError("");
      })
      .catch(() => {
        if (!post) setError("Article not found.");
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <main className="detail-page shell">
        <p className="loading-note">
          <LoaderCircle className="spin" size={16} /> Loading article…
        </p>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="detail-page shell">
        <SeoHead title="Article Not Found — Azeesha Naveed" />
        <h1>Article not found</h1>
        <Link className="btn btn-primary" to="/">
          <ArrowLeft size={16} /> Back home
        </Link>
      </main>
    );
  }

  return (
    <main className="detail-page shell blog-detail">
      <SeoHead title={`${post.title} — Azeesha Naveed`} description={post.excerpt || post.title} />
      <Link to="/#blog" className="back-link detail-back">
        <ArrowLeft size={15} /> Back to portfolio
      </Link>
      <span className="eyebrow">
        BLOG POST · {new Date(post.createdAt || Date.now()).toLocaleDateString()}
      </span>
      <h1>{post.title}</h1>
      <div className="project-tags detail-tags">
        {(post.tags || []).map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <article className="info-card blog-article">
        <MarkdownRenderer content={post.content} />
      </article>
    </main>
  );
}

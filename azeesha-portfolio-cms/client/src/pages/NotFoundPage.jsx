import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import SeoHead from "../components/SeoHead";

/**
 * Custom 404 Not Found page.
 */
export default function NotFoundPage() {
  return (
    <main className="not-found">
      <SeoHead title="404 Page Not Found — Azeesha Naveed" />
      <span>404</span>
      <h1>This page wandered off.</h1>
      <Link className="btn btn-primary" to="/">
        Back home <ArrowUpRight size={17} />
      </Link>
    </main>
  );
}

import React from "react";
import { Navigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

/**
 * Route guard protecting the Admin Dashboard from unauthenticated visitors.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, checking } = useAuth();

  if (checking) {
    return (
      <div className="admin-bg">
        <div className="loading-panel">
          <LoaderCircle className="spin" size={24} />
          <span>Verifying admin session…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

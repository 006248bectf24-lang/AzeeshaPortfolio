import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

/**
 * Manages admin authentication state, token persistence, and session verification.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("portfolio_token"));
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(Boolean(localStorage.getItem("portfolio_token")));

  useEffect(() => {
    if (!token) {
      setAdmin(null);
      setChecking(false);
      return;
    }

    let cancelled = false;
    api
      .get("/auth/me")
      .then((res) => {
        if (!cancelled) setAdmin(res.data.admin);
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem("portfolio_token");
          setToken(null);
          setAdmin(null);
        }
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    localStorage.setItem("portfolio_token", res.data.token);
    setToken(res.data.token);
    setAdmin(res.data.admin);
    return res.data;
  };

  const logout = async () => {
    try {
      if (token) await api.post("/auth/logout");
    } catch {
      // Ignore network errors during logout cleanup
    } finally {
      localStorage.removeItem("portfolio_token");
      setToken(null);
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider value={{ token, admin, checking, isAuthenticated: Boolean(token), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

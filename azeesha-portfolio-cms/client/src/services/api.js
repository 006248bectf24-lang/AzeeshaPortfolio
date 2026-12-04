import axios from "axios";

/**
 * Shared Axios instance configured with the backend API URL
 * and automatic Bearer token injection for authenticated admin routes.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 12000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("portfolio_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname.startsWith("/admin/dashboard")) {
      localStorage.removeItem("portfolio_token");
    }
    return Promise.reject(error);
  }
);

export default api;

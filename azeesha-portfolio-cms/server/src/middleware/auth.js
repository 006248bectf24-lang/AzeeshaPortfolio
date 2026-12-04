import jwt from "jsonwebtoken";

/**
 * Wraps async Express route handlers and forwards errors to the global error middleware.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Verifies the Bearer JWT token for protected admin endpoints.
 */
export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Login required" });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: "JWT_SECRET is not configured" });
    }
    req.admin = jwt.verify(token, secret);
    return next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please login again." });
  }
};

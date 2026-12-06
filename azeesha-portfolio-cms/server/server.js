import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { createApp } from "./src/app.js";
import { ensureAdminAndSeed } from "./src/seed.js";

dotenv.config();

const PORT = process.env.PORT || 5000;
const app = createApp();

// Connect to MongoDB Atlas once and reuse the connection
// (Vercel runs this as a serverless function, so we connect on demand).
let dbReady = null;
function connectDb() {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve();
  }
  if (!dbReady) {
    if (!process.env.MONGODB_URI) {
      return Promise.reject(new Error("MONGODB_URI environment variable is not configured"));
    }
    dbReady = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .then(async () => {
        console.log(`Connected to MongoDB (${mongoose.connection.name})`);
        await ensureAdminAndSeed();
      })
      .catch((err) => {
        dbReady = null; // allow a retry on the next request
        throw err;
      });
  }
  return dbReady;
}

// Wrapper app: make sure the database is connected before any route runs.
const server = express();
server.set("trust proxy", 1);
server.use(async (req, res, next) => {
  try {
    await connectDb();
    next();
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    res.status(500).json({ message: "Database connection failed" });
  }
});
server.use(app);

export default server;

// Local development only: start the HTTP server (Vercel does not need this).
if (!process.env.VERCEL) {
  connectDb()
    .then(() => server.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
    .catch((err) => {
      console.error("MongoDB connection failed:", err.message);
      process.exit(1);
    });
}
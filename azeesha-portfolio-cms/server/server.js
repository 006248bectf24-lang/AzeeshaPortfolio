import dotenv from "dotenv";
import mongoose from "mongoose";
import { createApp } from "./src/app.js";
import { ensureAdminAndSeed } from "./src/seed.js";

dotenv.config();

const PORT = process.env.PORT || 5000;
const app = createApp();

// Connect to MongoDB Atlas, ensure initial admin & portfolio data exist, then start HTTP server.
mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log(`Connected to MongoDB (${mongoose.connection.name})`);
    await ensureAdminAndSeed();
export default app;

if (!process.env.VERCEL) {
  app.listen(process.env.PORT || 5000, () => console.log('Server running'));
}
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });

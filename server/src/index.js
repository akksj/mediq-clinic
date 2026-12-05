import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDb } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import appointmentRoutes from "./routes/appointments.js";
import queueRoutes from "./routes/queue.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "mediq-clinic" });
});

app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/queue", queueRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

// Connect to DB once (works for both local and Vercel)
let dbReady = null;
function ensureDb() {
  if (!dbReady) {
    dbReady = connectDb(process.env.MONGO_URI).catch((err) => {
      dbReady = null;
      throw err;
    });
  }
  return dbReady;
}

app.use(async (_req, _res, next) => {
  try {
    await ensureDb();
    next();
  } catch (err) {
    next(err);
  }
});

// Local development only
if (!process.env.VERCEL) {
  const port = Number(process.env.PORT || 5000);
  ensureDb()
    .then(() => app.listen(port, () => console.log(`MediQ API on :${port}`)))
    .catch((error) => {
      console.error("Failed to start", error);
      process.exit(1);
    });
}

export default app;

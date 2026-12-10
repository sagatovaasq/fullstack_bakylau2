import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/tasks.js";
import categoryRoutes from "./routes/categories.js";

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  console.error("DATABASE_URL және JWT_SECRET мәндерін .env файлына енгізіңіз.");
  process.exit(1);
}
const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/categories", categoryRoutes);
app.use((req, res) => res.status(404).json({ error: "Эндпоинт табылмады." }));
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === "23505") return res.status(409).json({ error: "Мұндай дерек бұрыннан бар." });
  res.status(500).json({ error: "Сервер қатесі. Кейінірек қайталап көріңіз." });
});
const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`API http://localhost:${port}`));

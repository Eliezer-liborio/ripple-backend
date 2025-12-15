import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import userRoutes from "./routes/users.js";
import experienceRoutes from "./routes/experiences.js";
import videoRoutes from "./routes/videos.js";
import followRoutes from "./routes/follows.js";

const app = express();

// ============================================================================
// MIDDLEWARE
// ============================================================================

// CORS
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================================================
// ROTAS
// ============================================================================

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API routes
app.use("/api/users", userRoutes);
app.use("/api/experiences", experienceRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/follows", followRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Rota não encontrada" });
});

// Error handler (deve ser o último middleware)
app.use(errorHandler);

// ============================================================================
// INICIAR SERVIDOR
// ============================================================================

const PORT = env.PORT;

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📝 Ambiente: ${env.NODE_ENV}`);
  console.log(`🔐 CORS habilitado para: ${env.CORS_ORIGIN.join(", ")}`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM recebido, encerrando servidor...");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("SIGINT recebido, encerrando servidor...");
  process.exit(0);
});

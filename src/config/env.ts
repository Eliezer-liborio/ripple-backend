import dotenv from "dotenv";

dotenv.config();

export const env = {
  // Server
  PORT: parseInt(process.env.PORT || "3001", 10),
  NODE_ENV: process.env.NODE_ENV || "development",

  // Database
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://user:password@localhost:5432/ripple_db",

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "your-super-secret-refresh-key-change-in-production",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "15m",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",

  // CORS
  CORS_ORIGIN: (process.env.CORS_ORIGIN || "http://localhost:3000,http://localhost:5173").split(","),

  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || "debug",
};

// Validar variáveis críticas
if (!env.DATABASE_URL) {
  throw new Error("DATABASE_URL não está configurada");
}

if (!env.JWT_SECRET) {
  throw new Error("JWT_SECRET não está configurada");
}

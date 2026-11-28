import express from "express";
import cors from "cors";
import helmet from "helmet";
import multer from "multer";

import aiRoutes from "./routes/ai.routes.js";
import medicationRoutes from "./routes/medication.routes.js";
import doseRoutes from "./routes/dose.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import { checkDatabase } from "./config/database.js";

const app = express();

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ||
  process.env.FRONTEND_URL ||
  "http://localhost:5173,http://localhost:5174"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(helmet());

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    const error = new Error("Origin not allowed by CORS.");
    error.status = 403;
    callback(error);
  },
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "X-Client-Id"],
}));

app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({ name: "MediOne API", status: "running" });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "medione-backend" });
});

app.get("/ready", async (_req, res) => {
  try {
    const connected = await checkDatabase();
    if (!connected) {
      return res.status(503).json({
        status: "not_ready",
        database: "disconnected",
      });
    }
    return res.json({ status: "ready", database: "connected" });
  } catch {
    return res.status(503).json({
      status: "not_ready",
      database: "disconnected",
    });
  }
});

app.use("/api/medications", medicationRoutes);
app.use("/api/doses", doseRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/ai", aiRoutes);

app.use((_req, res) => {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: "API endpoint not found." },
  });
});

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);

  let status = Number(error.status || error.statusCode) || 500;
  let code = "INTERNAL_ERROR";
  let message = "Something went wrong on the server.";

  if (error instanceof multer.MulterError) {
    status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    code = "UPLOAD_ERROR";
    message = error.code === "LIMIT_FILE_SIZE"
      ? "Prescription image must be 5 MB or smaller."
      : "There was a problem uploading the image.";
  } else if (error.name === "ValidationError" || error.name === "CastError") {
    status = 400;
    code = "VALIDATION_ERROR";
    message = "The submitted data is invalid.";
  } else if (error.code === 11000) {
    status = 409;
    code = "DUPLICATE_RECORD";
    message = "This record already exists.";
  } else if (status >= 400 && status < 500) {
    code = "REQUEST_ERROR";
    message = error.message || "The request could not be processed.";
  }

  if (status >= 500) {
    console.error("MediOne API error:", error);
  }

  return res.status(status).json({
    error: { code, message },
  });
});

export default app;

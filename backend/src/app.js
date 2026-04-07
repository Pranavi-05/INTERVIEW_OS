import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.js";
import { problemsRouter } from "./routes/problems.js";
import { coreSubjectsRouter } from "./routes/coreSubjects.js";
import { systemDesignRouter } from "./routes/systemDesign.js";
import { dailyPlansRouter } from "./routes/dailyPlans.js";
import { dashboardRouter } from "./routes/dashboard.js";
import { mocksRouter } from "./routes/mocks.js";
import { notificationsRouter } from "./routes/notifications.js";
import { calendarRouter } from "./routes/calendar.js";
import { metaRouter } from "./routes/meta.js";

export const app = express();

app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "interview-os-api" });
});

app.use("/api/auth", authRouter);
app.use("/api/problems", problemsRouter);
app.use("/api/core-subjects", coreSubjectsRouter);
app.use("/api/system-design", systemDesignRouter);
app.use("/api/daily-plan", dailyPlansRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/mocks", mocksRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/calendar", calendarRouter);
app.use("/api/meta", metaRouter);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    message: error.message || "Internal server error."
  });
});

import express from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/http.js";
import { getDashboardData } from "../services/dashboardService.js";

export const dashboardRouter = express.Router();

dashboardRouter.use(requireAuth);

dashboardRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const dashboard = await getDashboardData(req.user.id);
    res.json(dashboard);
  })
);

import express from "express";
import { buildRoadmapPreview } from "../services/roadmapService.js";

export const metaRouter = express.Router();

metaRouter.get("/roadmap-preview", (_req, res) => {
  res.json({ roadmap: buildRoadmapPreview() });
});

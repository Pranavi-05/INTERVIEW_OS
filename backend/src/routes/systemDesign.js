import express from "express";
import { query } from "../db/pool.js";
import { asyncHandler } from "../utils/http.js";
import { requireAuth } from "../middleware/auth.js";

export const systemDesignRouter = express.Router();

systemDesignRouter.use(requireAuth);

systemDesignRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const { rows } = await query("SELECT * FROM system_design_topics ORDER BY type, id");
    res.json({ topics: rows });
  })
);

systemDesignRouter.post(
  "/:topicId/attempt",
  asyncHandler(async (req, res) => {
    const topicId = Number(req.params.topicId);
    const { notes = "", tradeoffs = "", diagram = "" } = req.body;

    await query(
      `
        INSERT INTO notifications (user_id, type, title, message)
        VALUES ($1, 'system_design', 'System design note saved', $2)
      `,
      [req.user.id, `Saved system design practice for topic ${topicId}. Tradeoffs: ${tradeoffs.slice(0, 120)}`]
    );

    res.json({ saved: true, topicId, notes, tradeoffs, diagram });
  })
);

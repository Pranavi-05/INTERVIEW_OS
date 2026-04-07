import express from "express";
import { query } from "../db/pool.js";
import { asyncHandler } from "../utils/http.js";
import { requireAuth } from "../middleware/auth.js";

export const coreSubjectsRouter = express.Router();

coreSubjectsRouter.use(requireAuth);

coreSubjectsRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const { rows } = await query("SELECT * FROM core_subjects ORDER BY subject, id");
    res.json({ topics: rows });
  })
);

coreSubjectsRouter.post(
  "/:topicId/response",
  asyncHandler(async (req, res) => {
    const topicId = Number(req.params.topicId);
    const { answer, confidence = 3 } = req.body;

    await query(
      `
        INSERT INTO notifications (user_id, type, title, message)
        VALUES ($1, 'core_subject', 'Core subject practice saved', $2)
      `,
      [req.user.id, `Saved written response for topic ${topicId}. Confidence ${confidence}/5.`]
    );

    res.json({ saved: true, topicId, answer: answer || "" });
  })
);

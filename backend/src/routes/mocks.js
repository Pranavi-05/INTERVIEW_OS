import express from "express";
import { query } from "../db/pool.js";
import { asyncHandler } from "../utils/http.js";
import { requireAuth } from "../middleware/auth.js";

export const mocksRouter = express.Router();

mocksRouter.use(requireAuth);

mocksRouter.post(
  "/start",
  asyncHandler(async (req, res) => {
    const { dayNumber, dsaProblemId, coreSubjectTopicId, systemDesignTopicId } = req.body;

    const { rows } = await query(
      `
        INSERT INTO mock_interviews (user_id, day_number, dsa_problem_id, core_subject_topic_id, system_design_topic_id)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `,
      [req.user.id, dayNumber || null, dsaProblemId || null, coreSubjectTopicId || null, systemDesignTopicId || null]
    );

    res.status(201).json({ mock: rows[0] });
  })
);

mocksRouter.post(
  "/:mockId/finish",
  asyncHandler(async (req, res) => {
    const { durationMinutes, explanationQuality, confidenceRating, notes } = req.body;
    const { rows } = await query(
      `
        UPDATE mock_interviews
        SET finished_at = NOW(),
            duration_minutes = $1,
            explanation_quality = $2,
            confidence_rating = $3,
            notes = $4
        WHERE id = $5 AND user_id = $6
        RETURNING *
      `,
      [durationMinutes || null, explanationQuality || null, confidenceRating || null, notes || "", Number(req.params.mockId), req.user.id]
    );

    res.json({ mock: rows[0] || null });
  })
);

mocksRouter.get(
  "/history",
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `
        SELECT *
        FROM mock_interviews
        WHERE user_id = $1
        ORDER BY started_at DESC
        LIMIT 10
      `,
      [req.user.id]
    );

    res.json({ history: rows });
  })
);

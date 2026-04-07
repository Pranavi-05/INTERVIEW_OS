import express from "express";
import { query } from "../db/pool.js";
import { asyncHandler, badRequest } from "../utils/http.js";
import { requireAuth } from "../middleware/auth.js";
import { scheduleRevisionSet } from "../services/revisionService.js";

export const problemsRouter = express.Router();

problemsRouter.use(requireAuth);

problemsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { topic, difficulty } = req.query;
    const filters = [];
    const values = [];

    if (topic) {
      values.push(topic);
      filters.push(`topic = $${values.length}`);
    }

    if (difficulty) {
      values.push(difficulty);
      filters.push(`difficulty = $${values.length}`);
    }

    const sql = `
      SELECT p.*, up.status, up.attempts, up.time_taken, up.notes, up.confidence
      FROM problems p
      LEFT JOIN user_problems up
        ON up.problem_id = p.id
       AND up.user_id = $${values.length + 1}
      ${filters.length ? `WHERE ${filters.join(" AND ")}` : ""}
      ORDER BY p.topic ASC, p.id ASC
    `;
    values.push(req.user.id);

    const { rows } = await query(sql, values);
    res.json({ problems: rows });
  })
);

problemsRouter.post(
  "/:problemId/progress",
  asyncHandler(async (req, res) => {
    const problemId = Number(req.params.problemId);
    const { status, timeTaken, notes, confidence, attempts = 1, addMistake, mistakeType, wrongIntuition, correctPattern } =
      req.body;

    if (!problemId || !status) {
      return badRequest(res, "Problem id and status are required.");
    }

    const { rows } = await query(
      `
        INSERT INTO user_problems (user_id, problem_id, status, attempts, time_taken, notes, confidence, last_solved_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $3 = 'solved' THEN NOW() ELSE NULL END)
        ON CONFLICT (user_id, problem_id)
        DO UPDATE SET
          status = EXCLUDED.status,
          attempts = user_problems.attempts + EXCLUDED.attempts,
          time_taken = EXCLUDED.time_taken,
          notes = EXCLUDED.notes,
          confidence = EXCLUDED.confidence,
          last_solved_at = CASE WHEN EXCLUDED.status = 'solved' THEN NOW() ELSE user_problems.last_solved_at END
        RETURNING *
      `,
      [req.user.id, problemId, status, attempts, timeTaken || null, notes || "", confidence || "unknown"]
    );

    const shouldRevise =
      status !== "solved" || Number(timeTaken || 0) > 45 || confidence === "not_confident";

    if (shouldRevise) {
      await scheduleRevisionSet({
        userId: req.user.id,
        problemId,
        reason: status !== "solved" ? "failed" : confidence === "not_confident" ? "not_confident" : "slow_solve"
      });
    }

    if (addMistake && mistakeType && wrongIntuition && correctPattern) {
      await query(
        `
          INSERT INTO mistakes (user_id, problem_id, mistake_type, wrong_intuition, correct_pattern, review_date)
          VALUES ($1, $2, $3, $4, $5, CURRENT_DATE + INTERVAL '3 days')
        `,
        [req.user.id, problemId, mistakeType, wrongIntuition, correctPattern]
      );
    }

    res.json({ progress: rows[0], revisionScheduled: shouldRevise });
  })
);

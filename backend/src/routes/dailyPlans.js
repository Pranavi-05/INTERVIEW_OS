import express from "express";
import { query } from "../db/pool.js";
import { asyncHandler, badRequest } from "../utils/http.js";
import { requireAuth } from "../middleware/auth.js";
import { getDueRevisions, completeRevision } from "../services/revisionService.js";

export const dailyPlansRouter = express.Router();

dailyPlansRouter.use(requireAuth);

function getDayNumber(startDate) {
  const base = new Date(startDate);
  const now = new Date();
  base.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((now.getTime() - base.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, Math.min(90, diffDays + 1));
}

dailyPlansRouter.get(
  "/today",
  asyncHandler(async (req, res) => {
    const requestedDay = Number(req.query.day);
    const dayNumber = requestedDay || getDayNumber(req.user.target_start_date);
    const planResult = await query(
      `
        SELECT dp.*,
          COALESCE(
            (
              SELECT json_agg(p.* ORDER BY p.id)
              FROM problems p
              WHERE p.id = ANY(dp.dsa_problem_ids)
            ),
            '[]'::json
          ) AS dsa_problems,
          COALESCE(
            (
              SELECT json_agg(p.* ORDER BY p.id)
              FROM problems p
              WHERE p.id = ANY(dp.revision_problem_ids)
            ),
            '[]'::json
          ) AS default_revision_problems,
          row_to_json(cs) AS core_subject,
          row_to_json(sd) AS system_design
        FROM daily_plans dp
        LEFT JOIN core_subjects cs ON cs.id = dp.core_subject_topic_id
        LEFT JOIN system_design_topics sd ON sd.id = dp.system_design_topic_id
        WHERE dp.day_number = $1
      `,
      [dayNumber]
    );

    const progressResult = await query(
      `
        SELECT *
        FROM user_progress
        WHERE user_id = $1 AND day_number = $2
      `,
      [req.user.id, dayNumber]
    );

    const dueRevisions = await getDueRevisions(req.user.id);
    const plan = planResult.rows[0];

    if (!plan) {
      return res.status(404).json({ message: "Plan not found. Run seed first." });
    }

    res.json({
      dayNumber,
      plan: {
        ...plan,
        revision_problems: dueRevisions.length ? dueRevisions : plan.default_revision_problems
      },
      progress: progressResult.rows[0] || null
    });
  })
);

dailyPlansRouter.post(
  "/:dayNumber/progress",
  asyncHandler(async (req, res) => {
    const dayNumber = Number(req.params.dayNumber);
    const { checklist = {}, totalMinutes = 0 } = req.body;

    if (!dayNumber) {
      return badRequest(res, "Valid day number required.");
    }

    const completed =
      Boolean(checklist.learnDone) &&
      Number(checklist.dsaCompleted || 0) >= 2 &&
      Number(checklist.revisionCompleted || 0) >= 1;

    const { rows } = await query(
      `
        INSERT INTO user_progress (user_id, day_number, completed, checklist, total_minutes, completed_at)
        VALUES ($1, $2, $3, $4, $5, CASE WHEN $3 THEN NOW() ELSE NULL END)
        ON CONFLICT (user_id, day_number)
        DO UPDATE SET
          completed = EXCLUDED.completed,
          checklist = EXCLUDED.checklist,
          total_minutes = EXCLUDED.total_minutes,
          completed_at = CASE WHEN EXCLUDED.completed THEN NOW() ELSE user_progress.completed_at END
        RETURNING *
      `,
      [req.user.id, dayNumber, completed, JSON.stringify(checklist), totalMinutes]
    );

    if (completed) {
      await query(
        `
          INSERT INTO notifications (user_id, type, title, message)
          VALUES ($1, 'streak', 'Day completed', $2)
        `,
        [req.user.id, `Day ${dayNumber} is complete. Discipline preserved.`]
      );
    }

    res.json({ progress: rows[0] });
  })
);

dailyPlansRouter.post(
  "/revisions/:revisionId/complete",
  asyncHandler(async (req, res) => {
    const revision = await completeRevision(Number(req.params.revisionId), req.user.id);

    if (!revision) {
      return res.status(404).json({ message: "Revision not found." });
    }

    res.json({ revision });
  })
);

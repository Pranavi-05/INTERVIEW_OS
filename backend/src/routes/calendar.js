import express from "express";
import { query } from "../db/pool.js";
import { asyncHandler } from "../utils/http.js";
import { requireAuth } from "../middleware/auth.js";

export const calendarRouter = express.Router();

calendarRouter.use(requireAuth);

calendarRouter.get(
  "/preferences",
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      "SELECT * FROM calendar_preferences WHERE user_id = $1",
      [req.user.id]
    );
    res.json({
      preferences: rows[0] || {
        start_hour: 18,
        end_hour: 21,
        timezone: "Asia/Kolkata",
        enabled: false
      }
    });
  })
);

calendarRouter.post(
  "/preferences",
  asyncHandler(async (req, res) => {
    const { startHour, endHour, timezone, enabled } = req.body;
    const { rows } = await query(
      `
        INSERT INTO calendar_preferences (user_id, start_hour, end_hour, timezone, enabled, updated_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
        ON CONFLICT (user_id)
        DO UPDATE SET
          start_hour = EXCLUDED.start_hour,
          end_hour = EXCLUDED.end_hour,
          timezone = EXCLUDED.timezone,
          enabled = EXCLUDED.enabled,
          updated_at = NOW()
        RETURNING *
      `,
      [req.user.id, startHour, endHour, timezone, Boolean(enabled)]
    );

    res.json({ preferences: rows[0] });
  })
);

calendarRouter.post(
  "/sync-preview",
  asyncHandler(async (req, res) => {
    const { dayNumber } = req.body;
    const planResult = await query("SELECT mock_task, estimated_time FROM daily_plans WHERE day_number = $1", [dayNumber]);
    const prefResult = await query("SELECT * FROM calendar_preferences WHERE user_id = $1", [req.user.id]);
    const preferences = prefResult.rows[0] || { start_hour: 18, end_hour: 21, timezone: "Asia/Kolkata" };
    const plan = planResult.rows[0];

    res.json({
      provider: "google-calendar",
      connected: false,
      event: {
        title: `InterviewOS Day ${dayNumber}`,
        description: plan?.mock_task || "Daily interview prep block",
        startHour: preferences.start_hour,
        endHour: preferences.end_hour,
        timezone: preferences.timezone,
        durationMinutes: plan?.estimated_time || 180
      }
    });
  })
);

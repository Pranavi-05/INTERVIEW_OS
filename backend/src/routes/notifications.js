import express from "express";
import { query } from "../db/pool.js";
import { asyncHandler } from "../utils/http.js";
import { requireAuth } from "../middleware/auth.js";

export const notificationsRouter = express.Router();

notificationsRouter.use(requireAuth);

notificationsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `
        SELECT *
        FROM notifications
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT 20
      `,
      [req.user.id]
    );

    res.json({ notifications: rows });
  })
);

notificationsRouter.post(
  "/mark-read",
  asyncHandler(async (req, res) => {
    await query("UPDATE notifications SET read = true WHERE user_id = $1", [req.user.id]);
    res.json({ success: true });
  })
);

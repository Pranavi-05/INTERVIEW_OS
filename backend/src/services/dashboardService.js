import { query } from "../db/pool.js";
import { getStreakStats } from "./streakService.js";
import { getDueRevisions } from "./revisionService.js";

export async function getDashboardData(userId) {
  const [problemStats, weakTopics, timeStats, progressStats, mistakes, streaks, dueRevision] =
    await Promise.all([
      query(
        `
          SELECT
            COUNT(*) FILTER (WHERE status = 'solved')::int AS solved_count,
            COUNT(*)::int AS attempted_count,
            COALESCE(ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'solved') / NULLIF(COUNT(*), 0), 1), 0) AS accuracy
          FROM user_problems
          WHERE user_id = $1
        `,
        [userId]
      ),
      query(
        `
          SELECT p.topic, COUNT(*)::int AS miss_count
          FROM mistakes m
          JOIN problems p ON p.id = m.problem_id
          WHERE m.user_id = $1
          GROUP BY p.topic
          ORDER BY miss_count DESC
          LIMIT 5
        `,
        [userId]
      ),
      query(
        `
          SELECT
            COALESCE(SUM(total_minutes), 0)::int AS total_minutes,
            COALESCE(AVG(total_minutes), 0)::int AS avg_daily_minutes
          FROM user_progress
          WHERE user_id = $1
        `,
        [userId]
      ),
      query(
        `
          SELECT day_number, completed, total_minutes, checklist
          FROM user_progress
          WHERE user_id = $1
          ORDER BY day_number DESC
          LIMIT 7
        `,
        [userId]
      ),
      query(
        `
          SELECT m.id, p.title, p.topic, m.mistake_type, m.review_date
          FROM mistakes m
          JOIN problems p ON p.id = m.problem_id
          WHERE m.user_id = $1
          ORDER BY m.review_date ASC
          LIMIT 8
        `,
        [userId]
      ),
      getStreakStats(userId),
      getDueRevisions(userId)
    ]);

  return {
    metrics: {
      solvedCount: problemStats.rows[0]?.solved_count || 0,
      attemptedCount: problemStats.rows[0]?.attempted_count || 0,
      accuracy: Number(problemStats.rows[0]?.accuracy || 0),
      totalMinutes: timeStats.rows[0]?.total_minutes || 0,
      averageDailyMinutes: timeStats.rows[0]?.avg_daily_minutes || 0
    },
    weakTopics: weakTopics.rows,
    weeklyProgress: progressStats.rows.reverse(),
    mistakes: mistakes.rows,
    streaks,
    dueRevision
  };
}

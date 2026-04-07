import { query } from "../db/pool.js";

export async function getStreakStats(userId) {
  const { rows } = await query(
    `
      SELECT day_number, completed, completed_at::date AS completed_date
      FROM user_progress
      WHERE user_id = $1
      ORDER BY day_number ASC
    `,
    [userId]
  );

  let currentStreak = 0;
  let longestStreak = 0;
  let running = 0;

  rows.forEach((row) => {
    if (row.completed) {
      running += 1;
      longestStreak = Math.max(longestStreak, running);
    } else {
      running = 0;
    }
  });

  for (let index = rows.length - 1; index >= 0; index -= 1) {
    if (!rows[index].completed) {
      break;
    }
    currentStreak += 1;
  }

  return {
    currentStreak,
    longestStreak,
    heatmap: rows.map((row) => ({
      dayNumber: row.day_number,
      completed: row.completed
    }))
  };
}

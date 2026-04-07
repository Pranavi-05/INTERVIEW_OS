import { query } from "../db/pool.js";

const revisionOffsets = [1, 3, 7];

export async function scheduleRevisionSet({ userId, problemId, reason, baseDate = new Date() }) {
  const values = [];
  const placeholders = [];

  revisionOffsets.forEach((offset, index) => {
    const dueDate = new Date(baseDate);
    dueDate.setDate(dueDate.getDate() + offset);
    const paramOffset = index * 5;

    placeholders.push(
      `($${paramOffset + 1}, $${paramOffset + 2}, $${paramOffset + 3}, $${paramOffset + 4}, $${paramOffset + 5}, false)`
    );
    values.push(userId, problemId, dueDate.toISOString().slice(0, 10), index + 1, reason);
  });

  await query(
    `
      INSERT INTO revisions (user_id, problem_id, due_date, stage, reason, completed)
      VALUES ${placeholders.join(", ")}
      ON CONFLICT DO NOTHING
    `,
    values
  );
}

export async function getDueRevisions(userId) {
  const { rows } = await query(
    `
      SELECT r.id, r.problem_id, r.due_date, r.stage, r.reason, p.title, p.topic, p.difficulty
        , p.link, p.estimated_minutes
      FROM revisions r
      JOIN problems p ON p.id = r.problem_id
      WHERE r.user_id = $1
        AND r.completed = false
        AND r.due_date <= CURRENT_DATE
      ORDER BY r.due_date ASC, r.stage ASC
      LIMIT 10
    `,
    [userId]
  );

  return rows;
}

export async function completeRevision(revisionId, userId) {
  const { rows } = await query(
    `
      UPDATE revisions
      SET completed = true
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `,
    [revisionId, userId]
  );

  return rows[0] || null;
}

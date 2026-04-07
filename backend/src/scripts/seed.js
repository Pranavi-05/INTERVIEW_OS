import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { pool, query } from "../db/pool.js";
import { coreSubjects, dsaProblems, systemDesignTopics } from "../data/seedData.js";
import { buildRoadmap } from "../services/roadmapService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  const schemaPath = path.join(__dirname, "../db/schema.sql");
  const schemaSql = await fs.readFile(schemaPath, "utf8");
  await pool.query(schemaSql);

  for (const problem of dsaProblems) {
    await query(
      `
        INSERT INTO problems (title, difficulty, topic, pattern_tag, link, estimated_minutes)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT DO NOTHING
      `,
      [problem.title, problem.difficulty, problem.topic, problem.patternTag, problem.link, problem.estimatedMinutes]
    );
  }

  for (const topic of coreSubjects) {
    await query(
      `
        INSERT INTO core_subjects (subject, topic, content, key_questions, video_links, mcqs, flashcards)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT DO NOTHING
      `,
      [
        topic.subject,
        topic.topic,
        topic.content,
        topic.keyQuestions,
        topic.videoLinks,
        JSON.stringify(topic.mcqs),
        JSON.stringify(topic.flashcards)
      ]
    );
  }

  for (const topic of systemDesignTopics) {
    await query(
      `
        INSERT INTO system_design_topics (type, topic, description, prompts)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT DO NOTHING
      `,
      [topic.type, topic.topic, topic.description, JSON.stringify(topic.prompts)]
    );
  }

  const [problemRows, coreRows, designRows] = await Promise.all([
    query("SELECT id, topic FROM problems ORDER BY id"),
    query("SELECT id, subject, topic FROM core_subjects ORDER BY id"),
    query("SELECT id, type, topic FROM system_design_topics ORDER BY id")
  ]);

  const roadmap = buildRoadmap(problemRows.rows, coreRows.rows, designRows.rows);

  for (const day of roadmap) {
    await query(
      `
        INSERT INTO daily_plans
          (day_number, learning_resource, dsa_topics, dsa_problem_ids, revision_problem_ids, core_subject_topic_id, system_design_topic_id, mock_task, estimated_time)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (day_number)
        DO UPDATE SET
          learning_resource = EXCLUDED.learning_resource,
          dsa_topics = EXCLUDED.dsa_topics,
          dsa_problem_ids = EXCLUDED.dsa_problem_ids,
          revision_problem_ids = EXCLUDED.revision_problem_ids,
          core_subject_topic_id = EXCLUDED.core_subject_topic_id,
          system_design_topic_id = EXCLUDED.system_design_topic_id,
          mock_task = EXCLUDED.mock_task,
          estimated_time = EXCLUDED.estimated_time
      `,
      [
        day.dayNumber,
        JSON.stringify(day.learningResource),
        day.dsaTopics,
        day.dsaProblemIds,
        day.revisionProblemIds,
        day.coreSubjectTopicId,
        day.systemDesignTopicId,
        day.mockTask,
        day.estimatedTime
      ]
    );
  }

  const sampleEmail = "demo@interviewos.dev";
  const existing = await query("SELECT id FROM users WHERE email = $1", [sampleEmail]);
  if (!existing.rows[0]) {
    const passwordHash = await bcrypt.hash("demo1234", 10);
    await query(
      `
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
      `,
      ["Demo User", sampleEmail, passwordHash]
    );
  }

  console.log("Seed complete.");
  await pool.end();
}

run().catch(async (error) => {
  console.error("Seed failed:", error);
  await pool.end();
  process.exit(1);
});

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  target_start_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS problems (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  difficulty VARCHAR(20) NOT NULL,
  topic VARCHAR(100) NOT NULL,
  pattern_tag VARCHAR(100) NOT NULL,
  link TEXT NOT NULL,
  estimated_minutes INTEGER DEFAULT 35,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (title, topic)
);

CREATE TABLE IF NOT EXISTS core_subjects (
  id SERIAL PRIMARY KEY,
  subject VARCHAR(20) NOT NULL,
  topic VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  key_questions TEXT[] NOT NULL DEFAULT '{}',
  video_links TEXT[] NOT NULL DEFAULT '{}',
  mcqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  flashcards JSONB NOT NULL DEFAULT '[]'::jsonb,
  UNIQUE (subject, topic)
);

CREATE TABLE IF NOT EXISTS system_design_topics (
  id SERIAL PRIMARY KEY,
  type VARCHAR(10) NOT NULL,
  topic VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  prompts JSONB NOT NULL DEFAULT '[]'::jsonb,
  UNIQUE (type, topic)
);

CREATE TABLE IF NOT EXISTS daily_plans (
  id SERIAL PRIMARY KEY,
  day_number INTEGER UNIQUE NOT NULL CHECK (day_number BETWEEN 1 AND 90),
  learning_resource JSONB NOT NULL DEFAULT '{}'::jsonb,
  dsa_topics TEXT[] NOT NULL DEFAULT '{}',
  dsa_problem_ids INTEGER[] NOT NULL DEFAULT '{}',
  revision_problem_ids INTEGER[] NOT NULL DEFAULT '{}',
  core_subject_topic_id INTEGER REFERENCES core_subjects(id),
  system_design_topic_id INTEGER REFERENCES system_design_topics(id),
  mock_task TEXT NOT NULL,
  estimated_time INTEGER NOT NULL DEFAULT 180
);

CREATE TABLE IF NOT EXISTS user_problems (
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  problem_id INTEGER REFERENCES problems(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'unsolved',
  attempts INTEGER NOT NULL DEFAULT 0,
  time_taken INTEGER,
  notes TEXT DEFAULT '',
  confidence VARCHAR(20) DEFAULT 'unknown',
  last_solved_at TIMESTAMP,
  PRIMARY KEY (user_id, problem_id)
);

CREATE TABLE IF NOT EXISTS revisions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  problem_id INTEGER REFERENCES problems(id) ON DELETE CASCADE,
  due_date DATE NOT NULL,
  stage INTEGER NOT NULL,
  reason VARCHAR(120) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, problem_id, due_date)
);

CREATE TABLE IF NOT EXISTS user_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number BETWEEN 1 AND 90),
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  checklist JSONB NOT NULL DEFAULT '{"learnDone":false,"dsaCompleted":0,"revisionCompleted":0,"coreDone":false,"designDone":false,"mockDone":false}'::jsonb,
  total_minutes INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMP,
  UNIQUE(user_id, day_number)
);

CREATE TABLE IF NOT EXISTS mistakes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  problem_id INTEGER REFERENCES problems(id) ON DELETE CASCADE,
  mistake_type VARCHAR(120) NOT NULL,
  wrong_intuition TEXT NOT NULL,
  correct_pattern TEXT NOT NULL,
  review_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mock_interviews (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  day_number INTEGER,
  dsa_problem_id INTEGER REFERENCES problems(id),
  core_subject_topic_id INTEGER REFERENCES core_subjects(id),
  system_design_topic_id INTEGER REFERENCES system_design_topics(id),
  started_at TIMESTAMP DEFAULT NOW(),
  finished_at TIMESTAMP,
  duration_minutes INTEGER,
  explanation_quality INTEGER,
  confidence_rating INTEGER,
  notes TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(40) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS calendar_preferences (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  start_hour INTEGER NOT NULL DEFAULT 18,
  end_hour INTEGER NOT NULL DEFAULT 21,
  timezone VARCHAR(80) NOT NULL DEFAULT 'Asia/Kolkata',
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_problems_topic ON problems(topic);
CREATE INDEX IF NOT EXISTS idx_core_subjects_subject ON core_subjects(subject);
CREATE INDEX IF NOT EXISTS idx_revisions_due_date ON revisions(user_id, due_date);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, read);

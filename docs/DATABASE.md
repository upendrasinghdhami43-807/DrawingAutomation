# Database

PostgreSQL 18. The SQL below is the design; the real schema is created by Alembic migrations in `services/api/migrations`. Only the `api` code reads or writes the database. Procrastinate keeps its own tables (apply its schema in a migration).

## Relations

```
subjects ─< chapters ─< topics ─< questions ─< lessons ─< lesson_sessions ─< lesson_events
                 │                                 │              └────────< messages
documents ─< document_links >─ chapters            └─< lesson_step_audio >─ audio_clips
visitors ─< lesson_sessions, uploads ─> lessons
ai_calls, review_items, feedback, rate_limit_hits
```

There are **no user accounts**. A visitor is a random browser token with no name, email or password.

## Schema

```sql
CREATE TABLE visitors (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  token_hash bytea NOT NULL UNIQUE,
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','hi','ne')),
  adult_confirmed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rate_limit_hits (
  key text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON rate_limit_hits (key, at);

CREATE TABLE subjects (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  sort int NOT NULL DEFAULT 0
);

CREATE TABLE chapters (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  subject_id uuid NOT NULL REFERENCES subjects ON DELETE CASCADE,
  number int NOT NULL,
  slug text NOT NULL,
  title text NOT NULL,
  marks int,
  UNIQUE (subject_id, number),
  UNIQUE (subject_id, slug)
);

CREATE TABLE topics (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  chapter_id uuid NOT NULL REFERENCES chapters ON DELETE CASCADE,
  code text NOT NULL,
  title text NOT NULL,
  sort int NOT NULL DEFAULT 0,
  UNIQUE (chapter_id, code)
);

CREATE TABLE questions (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  topic_id uuid NOT NULL REFERENCES topics ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  title text NOT NULL,
  statement text NOT NULL,
  solver_key text,
  params jsonb NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','review','published')),
  source_ref text,
  sort int NOT NULL DEFAULT 0,
  CHECK (status <> 'published' OR solver_key IS NOT NULL)
);
CREATE INDEX ON questions (topic_id, sort);

CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  subject_id uuid NOT NULL REFERENCES subjects,
  title text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('notes','syllabus','paper','solution')),
  storage_key text NOT NULL,
  page_count int NOT NULL,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private','published')),
  rights_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (visibility = 'private' OR rights_note IS NOT NULL)
);

CREATE TABLE document_links (
  document_id uuid NOT NULL REFERENCES documents ON DELETE CASCADE,
  chapter_id uuid NOT NULL REFERENCES chapters ON DELETE CASCADE,
  page_from int NOT NULL,
  page_to int NOT NULL CHECK (page_to >= page_from),
  PRIMARY KEY (document_id, chapter_id, page_from)
);

CREATE TABLE lessons (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  question_id uuid REFERENCES questions ON DELETE SET NULL,
  visitor_id uuid REFERENCES visitors ON DELETE CASCADE,  -- NULL = shared curated lesson
  params jsonb NOT NULL DEFAULT '{}',
  script jsonb NOT NULL,
  script_version int NOT NULL,
  engine_version text NOT NULL,
  trust text NOT NULL CHECK (trust IN ('verified','checked','explanation_only')),
  content_hash text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audio_clips (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  content_hash text NOT NULL UNIQUE,
  language text NOT NULL,
  voice text NOT NULL,
  model text NOT NULL,
  storage_key text NOT NULL,
  duration_ms int NOT NULL
);

CREATE TABLE lesson_step_audio (
  lesson_id uuid NOT NULL REFERENCES lessons ON DELETE CASCADE,
  step_id text NOT NULL,
  language text NOT NULL,
  audio_clip_id uuid NOT NULL REFERENCES audio_clips,
  PRIMARY KEY (lesson_id, step_id, language)
);

CREATE TABLE lesson_sessions (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  visitor_id uuid NOT NULL REFERENCES visitors ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES lessons ON DELETE CASCADE,
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','hi','ne')),
  last_step_id text,
  speed numeric(3,2) NOT NULL DEFAULT 1.0,
  completed_at timestamptz,
  started_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON lesson_sessions (visitor_id, started_at DESC);

CREATE TABLE lesson_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lesson_session_id uuid NOT NULL REFERENCES lesson_sessions ON DELETE CASCADE,
  at_ms int NOT NULL,
  type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'
);
CREATE INDEX ON lesson_events (lesson_session_id, id);

CREATE TABLE ai_calls (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  visitor_id uuid REFERENCES visitors ON DELETE SET NULL,
  purpose text NOT NULL CHECK (purpose IN ('parse','compose','answer','narrate','tts')),
  model text NOT NULL,
  prompt_version text NOT NULL,
  prompt jsonb,
  response jsonb,
  input_tokens int NOT NULL DEFAULT 0,
  output_tokens int NOT NULL DEFAULT 0,
  cost_usd numeric(10,6) NOT NULL DEFAULT 0,
  latency_ms int,
  status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON ai_calls (created_at);
CREATE INDEX ON ai_calls (visitor_id, created_at);

CREATE TABLE messages (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  lesson_session_id uuid NOT NULL REFERENCES lesson_sessions ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('student','tutor')),
  step_id text NOT NULL,
  text text NOT NULL,
  overlay jsonb,
  ai_call_id uuid REFERENCES ai_calls ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON messages (lesson_session_id, created_at);

CREATE TABLE uploads (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  visitor_id uuid NOT NULL REFERENCES visitors ON DELETE CASCADE,
  storage_key text,
  mime_type text,
  size_bytes int,
  text_prompt text,
  status text NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','processing','needs_clarification','done','failed')),
  parsed jsonb,
  lesson_id uuid REFERENCES lessons ON DELETE SET NULL,
  error_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (storage_key IS NOT NULL OR text_prompt IS NOT NULL)
);
CREATE INDEX ON uploads (visitor_id, created_at DESC);

CREATE TABLE review_items (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  lesson_id uuid NOT NULL REFERENCES lessons ON DELETE CASCADE,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','approved','rejected')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE feedback (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  visitor_id uuid NOT NULL REFERENCES visitors ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES lessons ON DELETE CASCADE,
  step_id text,
  rating smallint NOT NULL CHECK (rating IN (-1, 1)),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

## Rules

- "Notes database" = `documents` + `document_links`; the PDF files themselves live in file storage, not in table rows.
- Audio, images and videos are never stored as database blobs; only their `storage_key`.
- `lessons.content_hash` = SHA-256 of canonical JSON of (question or plan, params, engine version, and `visitor_id` for private lessons).
- Every AI call writes one `ai_calls` row, including failures. Monthly and daily spend are sums over `ai_calls.cost_usd`.
- "Delete my data" removes the visitor, which cascades to sessions, messages, uploads and private lessons. A job deletes the related files and clears `prompt`/`response` of their `ai_calls` rows.
- Visitors inactive for 180 days are deleted the same way. Old `rate_limit_hits` rows are removed daily.
- Catalogue seed data lives in `data/catalogue/*.yaml` and is loaded by an idempotent command keyed on `code`.

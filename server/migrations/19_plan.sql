ALTER TABLE offerings
  ADD COLUMN syllabus TEXT,
  ADD COLUMN ltpc TEXT,
  ADD COLUMN half TEXT CHECK (half IN ('full', 'H1', 'H2'));

CREATE TABLE meetings (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  offering_id TEXT NOT NULL REFERENCES offerings(id) ON DELETE CASCADE,
  section TEXT NOT NULL DEFAULT '',
  audience TEXT NOT NULL DEFAULT '',
  day SMALLINT NOT NULL CHECK (day BETWEEN 0 AND 5),
  starts SMALLINT NOT NULL,
  ends SMALLINT NOT NULL,
  lab BOOLEAN NOT NULL DEFAULT false,
  CHECK (starts < ends)
);

CREATE TABLE picks (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  offering_id TEXT NOT NULL REFERENCES offerings(id) ON DELETE CASCADE,
  section TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (user_id, offering_id)
);

CREATE INDEX idx_meetings_offering_id ON meetings(offering_id);

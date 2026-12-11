CREATE TABLE lists (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL CHECK (kind IN ('semester', 'electives')),
  season offering_season NOT NULL,
  year SMALLINT NOT NULL,
  position INT NOT NULL,
  UNIQUE (slug, season, year)
);

CREATE TABLE list_sections (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '',
  position INT NOT NULL
);

CREATE TABLE list_items (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  section_id TEXT NOT NULL REFERENCES list_sections(id) ON DELETE CASCADE,
  course_id TEXT REFERENCES courses(id) ON DELETE CASCADE,
  label TEXT,
  ref TEXT,
  note TEXT NOT NULL DEFAULT '',
  position INT NOT NULL,
  CHECK ((course_id IS NULL) <> (label IS NULL))
);

CREATE INDEX idx_list_sections_list_id ON list_sections(list_id);
CREATE INDEX idx_list_items_section_id ON list_items(section_id);

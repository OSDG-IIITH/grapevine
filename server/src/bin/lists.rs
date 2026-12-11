use serde::Deserialize;
use sqlx::PgPool;

#[derive(Deserialize)]
struct Course {
    code: String,
    name: String,
    description: Option<String>,
    #[serde(default)]
    shortnames: Vec<String>,
}

#[derive(Deserialize)]
struct Term {
    season: String,
    year: i16,
    lists: Vec<List>,
}

#[derive(Deserialize)]
struct List {
    slug: String,
    title: String,
    kind: String,
    #[serde(default)]
    description: String,
    sections: Vec<Section>,
}

#[derive(Deserialize)]
struct Section {
    #[serde(default)]
    title: String,
    items: Vec<Item>,
}

#[derive(Deserialize)]
struct Item {
    course: Option<String>,
    label: Option<String>,
    #[serde(rename = "ref")]
    target: Option<String>,
    #[serde(default)]
    note: String,
}

fn read<T: for<'de> Deserialize<'de>>(path: &str) -> T {
    let s = std::fs::read_to_string(path)
        .unwrap_or_else(|e| panic!("[lists] cannot read {path}: {e}"));
    serde_json::from_str(&s)
        .unwrap_or_else(|e| panic!("[lists] cannot parse {path}: {e}"))
}

/// replaces each term's lists from seed/lists.json, adding listed courses that are missing from the db
#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();
    let url = std::env::var("DATABASE_URL").expect("DATABASE_URL must be set");
    let pool = PgPool::connect(&url).await.expect("failed to connect to database");

    let courses: Vec<Course> = read("seed/courses.json");
    let terms: Vec<Term> = read("seed/lists.json");

    let mut tx = pool.begin().await.expect("failed to start transaction");

    for t in &terms {
        let slugs: Vec<&str> = t.lists.iter().map(|l| l.slug.as_str()).collect();
        for l in &t.lists {
            for i in l.sections.iter().flat_map(|s| &s.items) {
                if i.course.is_some() == i.label.is_some() {
                    panic!("[lists] ERROR: an item in \"{}\" needs exactly one of course or label", l.slug);
                }
                if let Some(r) = &i.target {
                    if !slugs.contains(&r.as_str()) {
                        panic!("[lists] ERROR: \"{}\" refers to unknown list \"{r}\"", l.slug);
                    }
                }
            }
        }

        let mut missing: Vec<String> = Vec::new();
        for code in t.lists.iter().flat_map(|l| &l.sections).flat_map(|s| &s.items).filter_map(|i| i.course.as_ref()) {
            let Some(c) = courses.iter().find(|c| &c.code == code) else { continue };
            let added = sqlx::query!(
                "INSERT INTO courses (code, name, description, shortnames) VALUES ($1, $2, $3, $4)
                 ON CONFLICT (code) DO NOTHING",
                c.code, c.name, c.description, &c.shortnames
            )
            .execute(&mut *tx)
            .await
            .unwrap_or_else(|e| panic!("[lists] failed adding course {code}: {e}"));
            if added.rows_affected() > 0 { println!("[lists] added course {code}"); }
        }

        sqlx::query!("DELETE FROM lists WHERE season = $1::offering_season AND year = $2", t.season as _, t.year)
            .execute(&mut *tx)
            .await
            .expect("[lists] failed clearing lists");

        for (lpos, l) in t.lists.iter().enumerate() {
            let listid = sqlx::query_scalar!(
                "INSERT INTO lists (slug, title, description, kind, season, year, position)
                 VALUES ($1, $2, $3, $4, $5::offering_season, $6, $7) RETURNING id",
                l.slug, l.title, l.description, l.kind, t.season as _, t.year, lpos as i32
            )
            .fetch_one(&mut *tx)
            .await
            .unwrap_or_else(|e| panic!("[lists] failed inserting {}: {e}", l.slug));

            for (spos, s) in l.sections.iter().enumerate() {
                let sectionid = sqlx::query_scalar!(
                    "INSERT INTO list_sections (list_id, title, position) VALUES ($1, $2, $3) RETURNING id",
                    listid, s.title, spos as i32
                )
                .fetch_one(&mut *tx)
                .await
                .unwrap_or_else(|e| panic!("[lists] failed inserting section in {}: {e}", l.slug));

                for (ipos, i) in s.items.iter().enumerate() {
                    let courseid = match &i.course {
                        Some(code) => {
                            let id = sqlx::query_scalar!(
                                "SELECT id FROM courses WHERE code = $1 AND deleted_at IS NULL", code
                            )
                            .fetch_optional(&mut *tx)
                            .await
                            .unwrap_or_else(|e| panic!("[lists] failed looking up course {code}: {e}"));
                            if id.is_none() { missing.push(format!("{code} ({})", l.slug)); continue; }
                            id
                        }
                        None => None,
                    };
                    sqlx::query!(
                        "INSERT INTO list_items (section_id, course_id, label, ref, note, position)
                         VALUES ($1, $2, $3, $4, $5, $6)",
                        sectionid, courseid, i.label, i.target, i.note, ipos as i32
                    )
                    .execute(&mut *tx)
                    .await
                    .unwrap_or_else(|e| panic!("[lists] failed inserting item in {}: {e}", l.slug));
                }
            }
        }

        if !missing.is_empty() {
            panic!("[lists] ERROR: courses not found: {}", missing.join(", "));
        }
        println!("[lists] {} lists for {}{}", t.lists.len(), t.season, t.year);
    }

    tx.commit().await.expect("failed to commit");
}

use std::collections::HashMap;
use serde::Serialize;
use sqlx::PgPool;
use crate::error::AppError;
use super::{course::{self, CourseLean}, offering::Season};

#[derive(Debug, Serialize)]
pub struct ListLean {
    pub slug: String,
    pub title: String,
    pub kind: String,
    pub season: Season,
    pub year: i16,
    pub count: i64,
}

#[derive(Debug, Serialize)]
pub struct ListItem {
    pub course: Option<CourseLean>,
    pub label: Option<String>,
    #[serde(rename = "ref")]
    pub target: Option<String>,
    pub reftitle: Option<String>,
    pub note: String,
}

#[derive(Debug, Serialize)]
pub struct ListSection {
    pub title: String,
    pub items: Vec<ListItem>,
}

#[derive(Debug, Serialize)]
pub struct ListDetail {
    pub slug: String,
    pub title: String,
    pub description: String,
    pub kind: String,
    pub season: Season,
    pub year: i16,
    pub sections: Vec<ListSection>,
}

/// all lists, newest term first
pub async fn list(pool: &PgPool) -> Result<Vec<ListLean>, AppError> {
    Ok(sqlx::query_as!(
        ListLean,
        r#"SELECT l.slug, l.title, l.kind, l.season AS "season: Season", l.year,
                  (SELECT COUNT(*) FROM list_items i JOIN list_sections s ON s.id = i.section_id WHERE s.list_id = l.id) AS "count!"
           FROM lists l
           ORDER BY l.year DESC, l.season, l.position"#
    )
    .fetch_all(pool)
    .await?)
}

/// one list with its sections, in the given term or the latest that has it
pub async fn get(pool: &PgPool, slug: &str, season: Option<Season>, year: Option<i16>) -> Result<ListDetail, AppError> {
    let l = sqlx::query!(
        r#"SELECT id, slug, title, description, kind, season AS "season: Season", year
           FROM lists
           WHERE slug = $1 AND ($2::offering_season IS NULL OR season = $2) AND ($3::int2 IS NULL OR year = $3)
           ORDER BY year DESC, season
           LIMIT 1"#,
        slug, season as Option<Season>, year
    )
    .fetch_optional(pool)
    .await?
    .ok_or(AppError::NotFound)?;

    let rows = sqlx::query!(
        r#"SELECT s.id AS section, s.title, i.course_id, i.label, i.ref, i.note, r.title AS "reftitle?"
           FROM list_sections s
           JOIN list_items i ON i.section_id = s.id
           LEFT JOIN lists r ON r.slug = i.ref AND r.season = $2 AND r.year = $3
           WHERE s.list_id = $1
           ORDER BY s.position, i.position"#,
        l.id, l.season.clone() as Season, l.year
    )
    .fetch_all(pool)
    .await?;

    let courses: HashMap<String, CourseLean> = course::list(pool, None, None, None, None).await?
        .into_iter()
        .map(|c| (c.id.clone(), c))
        .collect();

    let mut sections: Vec<ListSection> = Vec::new();
    let mut last = String::new();
    for r in rows {
        if r.section != last {
            sections.push(ListSection { title: r.title, items: Vec::new() });
            last = r.section;
        }
        let course = match r.course_id {
            Some(id) => match courses.get(&id) {
                Some(c) => Some(c.clone()),
                None => continue,
            },
            None => None,
        };
        sections.last_mut().unwrap().items.push(ListItem {
            course, label: r.label, target: r.r#ref, reftitle: r.reftitle, note: r.note,
        });
    }

    Ok(ListDetail {
        slug: l.slug, title: l.title, description: l.description, kind: l.kind,
        season: l.season, year: l.year, sections,
    })
}

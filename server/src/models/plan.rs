use serde::{Deserialize, Serialize};
use sqlx::PgPool;
use crate::error::AppError;
use super::offering::Season;

#[derive(Debug, Serialize)]
pub struct Meeting {
    pub day: i16,
    pub starts: i16,
    pub ends: i16,
    pub lab: bool,
}

#[derive(Debug, Serialize)]
pub struct Section {
    pub name: String,
    pub audience: String,
    pub meetings: Vec<Meeting>,
}

#[derive(Debug, Serialize)]
pub struct PlanCourse {
    pub offering_id: String,
    pub code: String,
    pub name: String,
    pub shortnames: Vec<String>,
    pub ltpc: Option<String>,
    pub half: Option<String>,
    pub faculty: Vec<String>,
    pub sections: Vec<Section>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Pick {
    pub offering_id: String,
    pub section: String,
}

#[derive(Debug, Serialize)]
pub struct Plan {
    pub season: Season,
    pub year: i16,
    pub courses: Vec<PlanCourse>,
    pub picks: Vec<Pick>,
}

#[derive(Debug, Deserialize)]
pub struct SavePicks {
    pub season: Season,
    pub year: i16,
    pub picks: Vec<Pick>,
}

/// latest term that has a timetable
async fn latest(pool: &PgPool) -> Result<(Season, i16), AppError> {
    let r = sqlx::query!(
        r#"SELECT o.season AS "season: Season", o.year
           FROM meetings m JOIN offerings o ON o.id = m.offering_id
           ORDER BY o.year DESC, (o.season = 'M') DESC
           LIMIT 1"#
    )
    .fetch_optional(pool)
    .await?
    .ok_or(AppError::NotFound)?;
    Ok((r.season, r.year))
}

/// a term's timetabled courses with the user's picks
pub async fn get(pool: &PgPool, user: &str, term: Option<(Season, i16)>) -> Result<Plan, AppError> {
    let (season, year) = match term {
        Some(t) => t,
        None => latest(pool).await?,
    };

    let rows = sqlx::query!(
        r#"SELECT o.id, c.code, c.name, c.shortnames, o.ltpc, o.half,
                  COALESCE((SELECT array_agg(f.name ORDER BY f.name) FROM offering_faculty x
                            JOIN faculty f ON f.id = x.faculty_id WHERE x.offering_id = o.id), '{}') AS "faculty!",
                  m.section, m.audience, m.day, m.starts, m.ends, m.lab
           FROM meetings m
           JOIN offerings o ON o.id = m.offering_id
           JOIN courses c ON c.id = o.course_id
           WHERE o.season = $1 AND o.year = $2 AND o.deleted_at IS NULL AND c.deleted_at IS NULL
           ORDER BY c.name, c.code, m.section, m.day, m.starts"#,
        season.clone() as Season, year
    )
    .fetch_all(pool)
    .await?;

    let mut courses: Vec<PlanCourse> = vec![];
    for r in rows {
        if courses.last().map(|c| c.offering_id != r.id).unwrap_or(true) {
            courses.push(PlanCourse {
                offering_id: r.id, code: r.code, name: r.name, shortnames: r.shortnames, ltpc: r.ltpc, half: r.half,
                faculty: r.faculty, sections: vec![],
            });
        }
        let c = courses.last_mut().unwrap();
        if c.sections.last().map(|s| s.name != r.section).unwrap_or(true) {
            c.sections.push(Section { name: r.section, audience: r.audience, meetings: vec![] });
        }
        c.sections.last_mut().unwrap().meetings.push(Meeting { day: r.day, starts: r.starts, ends: r.ends, lab: r.lab });
    }

    let picks = sqlx::query_as!(
        Pick,
        r#"SELECT p.offering_id, p.section FROM picks p
           JOIN offerings o ON o.id = p.offering_id
           WHERE p.user_id = $1 AND o.season = $2 AND o.year = $3"#,
        user, season.clone() as Season, year
    )
    .fetch_all(pool)
    .await?;

    Ok(Plan { season, year, courses, picks })
}

/// replaces the user's picks for a term
pub async fn save(pool: &PgPool, user: &str, body: SavePicks) -> Result<(), AppError> {
    let mut tx = pool.begin().await?;
    sqlx::query!(
        "DELETE FROM picks p USING offerings o
         WHERE o.id = p.offering_id AND p.user_id = $1 AND o.season = $2 AND o.year = $3",
        user, body.season.clone() as Season, body.year
    )
    .execute(&mut *tx)
    .await?;

    for p in &body.picks {
        let n = sqlx::query!(
            "INSERT INTO picks (user_id, offering_id, section)
             SELECT $1, o.id, $3 FROM offerings o
             WHERE o.id = $2 AND o.season = $4 AND o.year = $5 AND o.deleted_at IS NULL
               AND EXISTS (SELECT 1 FROM meetings m WHERE m.offering_id = o.id AND m.section = $3)",
            user, p.offering_id, p.section, body.season.clone() as Season, body.year
        )
        .execute(&mut *tx)
        .await?;
        if n.rows_affected() == 0 {
            return Err(AppError::BadRequest("unknown course or section".into()));
        }
    }
    tx.commit().await?;
    Ok(())
}

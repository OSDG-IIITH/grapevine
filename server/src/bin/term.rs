use serde::Deserialize;
use sqlx::{PgPool, Postgres, Transaction};

#[derive(Deserialize)]
struct Timetable {
    courses: Vec<Entry>,
}

#[derive(Deserialize)]
struct Entry {
    code: Option<String>,
    name: String,
    section: Option<String>,
    audience: Option<String>,
    half: Option<String>,
    #[serde(default)]
    slots: Vec<String>,
    #[serde(default)]
    labs: Vec<Lab>,
}

#[derive(Deserialize)]
struct Lab {
    day: String,
    start: String,
    end: String,
}

struct Syllabus {
    code: String,
    name: String,
    ltpc: Option<String>,
    half: Option<String>,
    faculty: Vec<String>,
    body: String,
}

const DAYS: [&str; 6] = ["mon", "tue", "wed", "thu", "fri", "sat"];
const SLOTS: [(i16, i16); 6] = [(510, 595), (605, 690), (700, 785), (840, 925), (935, 1020), (1030, 1120)];

/// expands "A2" (mon+thu slot 2) or "mon2" into (day, starts, ends)
fn slot(s: &str) -> Option<Vec<(i16, i16, i16)>> {
    let (days, n) = s.split_at(s.len().checked_sub(1)?);
    let (starts, ends) = *SLOTS.get(n.parse::<usize>().ok()?.checked_sub(1)?)?;
    let days: Vec<i16> = match days {
        "A" => vec![0, 3],
        "B" => vec![1, 4],
        "C" => vec![2, 5],
        d => vec![DAYS.iter().position(|x| *x == d)? as i16],
    };
    Some(days.into_iter().map(|d| (d, starts, ends)).collect())
}

fn minutes(t: &str) -> Option<i16> {
    let (h, m) = t.split_once(':')?;
    Some(h.parse::<i16>().ok()? * 60 + m.parse::<i16>().ok()?)
}

fn half(h: Option<&str>) -> Option<String> {
    h.filter(|h| ["full", "H1", "H2"].contains(h)).map(String::from)
}

/// drops a section suffix ("HS8.102a" -> "HS8.102") when only the base course exists
fn base<'a>(courses: &[(String, String)], code: &'a str) -> &'a str {
    let known = |c: &str| courses.iter().any(|(k, _)| k == c);
    match code.as_bytes() {
        [.., d, l] if d.is_ascii_digit() && l.is_ascii_lowercase() && !known(code) && known(&code[..code.len() - 1]) => &code[..code.len() - 1],
        _ => code,
    }
}

fn words(name: &str) -> Vec<String> {
    name.to_lowercase().split(|c: char| !c.is_alphanumeric()).filter(|w| w.len() > 1).map(String::from).collect()
}

/// key of the one entry whose name holds every word of the given name
fn lookup<'a>(entries: &'a [(String, String)], name: &str) -> Option<&'a str> {
    let want = words(name);
    if want.is_empty() { return None; }
    let mut hits = entries.iter().filter(|(_, n)| { let have = words(n); want.iter().all(|w| have.contains(w)) || have.concat() == want.concat() });
    let hit = hits.next()?;
    hits.next().is_none().then_some(hit.0.as_str())
}

/// code for a course: the given one, else one found by name, else the next free NEW.nnn
fn resolve(courses: &mut Vec<(String, String)>, code: Option<&str>, name: &str) -> String {
    if let Some(c) = code.filter(|c| !c.eq_ignore_ascii_case("new")) {
        return base(courses, c).to_string();
    }
    if let Some(c) = lookup(courses, name) {
        return c.to_string();
    }
    let n = courses.iter().filter_map(|(c, _)| c.strip_prefix("NEW.")?.parse::<u32>().ok()).max().unwrap_or(0) + 1;
    let code = format!("NEW.{n:03}");
    courses.push((code.clone(), name.to_string()));
    code
}

/// splits a syllabus file into frontmatter fields and markdown body
fn parse(path: &std::path::Path) -> Result<Syllabus, String> {
    let text = std::fs::read_to_string(path).map_err(|e| e.to_string())?.replace("\r\n", "\n");
    let rest = text.strip_prefix("---\n").ok_or("missing frontmatter")?;
    let (head, body) = rest.split_once("\n---\n").ok_or("unclosed frontmatter")?;
    let field = |k: &str| {
        head.lines()
            .find_map(|l| l.strip_prefix(k)?.strip_prefix(':'))
            .map(|v| v.trim().to_string())
            .filter(|v| !v.is_empty())
    };
    let faculty = field("faculty")
        .map(|v| v.trim_matches(['[', ']']).split(',').map(|f| f.trim().to_string()).filter(|f| !f.is_empty()).collect())
        .unwrap_or_default();
    Ok(Syllabus {
        code: field("code").ok_or("missing code")?,
        name: field("name").ok_or("missing name")?,
        ltpc: field("ltpc"),
        half: half(field("half").as_deref()),
        faculty,
        body: body.trim().to_string(),
    })
}

/// finds or creates the course and its offering for the term
async fn offering(tx: &mut Transaction<'_, Postgres>, code: &str, name: &str, season: &str, year: i16) -> String {
    sqlx::query!(
        "INSERT INTO courses (code, name) VALUES ($1, $2) ON CONFLICT (code) DO NOTHING",
        code, name
    )
    .execute(&mut **tx)
    .await
    .unwrap_or_else(|e| panic!("[term] failed adding course {code}: {e}"));

    sqlx::query_scalar!(
        "INSERT INTO offerings (course_id, season, year)
         SELECT id, $2::offering_season, $3 FROM courses WHERE code = $1
         ON CONFLICT (course_id, season, year) DO UPDATE SET year = EXCLUDED.year
         RETURNING id",
        code, season as _, year
    )
    .fetch_one(&mut **tx)
    .await
    .unwrap_or_else(|e| panic!("[term] failed adding offering {code}: {e}"))
}

/// loads seed/<term>/syllabus/*.md and seed/<term>/timetable.json for a term like s2027
#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();
    let arg = std::env::args().nth(1).expect("usage: term <s2027|m2026>").to_lowercase();
    let season = arg.get(..1).map(str::to_uppercase).filter(|s| s == "S" || s == "M").expect("[term] term must start with s or m");
    let year: i16 = arg[1..].parse::<i16>().expect("[term] bad year") % 100;
    let dir = std::path::Path::new("seed").join(&arg);

    let url = std::env::var("DATABASE_URL").expect("DATABASE_URL must be set");
    let pool = PgPool::connect(&url).await.expect("failed to connect to database");
    let mut tx = pool.begin().await.expect("failed to start transaction");
    let mut warnings: Vec<String> = vec![];

    let people: Vec<(String, String)> = sqlx::query!("SELECT id, name FROM faculty WHERE deleted_at IS NULL")
        .fetch_all(&mut *tx)
        .await
        .expect("[term] failed reading faculty")
        .into_iter()
        .map(|r| (r.id, r.name))
        .collect();

    let mut courses: Vec<(String, String)> = sqlx::query!("SELECT code, name FROM courses WHERE deleted_at IS NULL")
        .fetch_all(&mut *tx)
        .await
        .expect("[term] failed reading courses")
        .into_iter()
        .map(|r| (r.code, r.name))
        .collect();

    let mut files: Vec<_> = std::fs::read_dir(dir.join("syllabus"))
        .map(|d| d.filter_map(Result::ok).map(|e| e.path()).filter(|p| p.extension().is_some_and(|x| x == "md")).collect())
        .unwrap_or_default();
    files.sort();

    for path in &files {
        let s = match parse(path) {
            Ok(s) => s,
            Err(e) => { warnings.push(format!("{}: {e}", path.display())); continue; }
        };
        let code = resolve(&mut courses, Some(&s.code), &s.name);
        let id = offering(&mut tx, &code, &s.name, &season, year).await;
        sqlx::query!(
            "UPDATE offerings SET syllabus = $2, ltpc = $3, half = COALESCE($4, half) WHERE id = $1",
            id, s.body, s.ltpc, s.half
        )
        .execute(&mut *tx)
        .await
        .unwrap_or_else(|e| panic!("[term] failed saving syllabus {}: {e}", s.code));

        let linked = sqlx::query_scalar!("SELECT COUNT(*) FROM offering_faculty WHERE offering_id = $1", id)
            .fetch_one(&mut *tx)
            .await
            .expect("[term] failed reading faculty")
            .unwrap_or(0);
        if linked > 0 { continue; }
        for f in &s.faculty {
            let Some(fid) = lookup(&people, f) else {
                warnings.push(format!("unknown faculty for {}: {f}", s.code));
                continue;
            };
            sqlx::query!(
                "INSERT INTO offering_faculty (offering_id, faculty_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
                id, fid
            )
            .execute(&mut *tx)
            .await
            .unwrap_or_else(|e| panic!("[term] failed linking {f}: {e}"));
        }
    }
    println!("[term] {} syllabi", files.len());

    let path = dir.join("timetable.json");
    if path.exists() {
        let text = std::fs::read_to_string(&path).expect("[term] cannot read timetable.json");
        let tt: Timetable = serde_json::from_str(&text).unwrap_or_else(|e| panic!("[term] cannot parse timetable.json: {e}"));

        sqlx::query!(
            "DELETE FROM meetings m USING offerings o
             WHERE o.id = m.offering_id AND o.season = $1::offering_season AND o.year = $2",
            season as _, year
        )
        .execute(&mut *tx)
        .await
        .expect("[term] failed clearing meetings");

        let mut count = 0;
        for e in &tt.courses {
            let code = resolve(&mut courses, e.code.as_deref(), &e.name);
            let mut meetings: Vec<(i16, i16, i16, bool)> = vec![];
            for s in &e.slots {
                match slot(s) {
                    Some(v) => meetings.extend(v.into_iter().map(|(d, a, b)| (d, a, b, false))),
                    None => warnings.push(format!("bad slot for {code}: {s}")),
                }
            }
            for l in &e.labs {
                match (DAYS.iter().position(|d| *d == l.day), minutes(&l.start), minutes(&l.end)) {
                    (Some(d), Some(a), Some(b)) if a < b => meetings.push((d as i16, a, b, true)),
                    _ => warnings.push(format!("bad lab for {code}: {} {}-{}", l.day, l.start, l.end)),
                }
            }

            let id = offering(&mut tx, &code, &e.name, &season, year).await;
            if let Some(h) = half(e.half.as_deref()) {
                sqlx::query!("UPDATE offerings SET half = $2 WHERE id = $1", id, h)
                    .execute(&mut *tx)
                    .await
                    .unwrap_or_else(|e| panic!("[term] failed setting half for {code}: {e}"));
            }
            let section = e.section.clone().unwrap_or_default();
            let audience = e.audience.clone().unwrap_or_default();
            for (day, starts, ends, lab) in meetings {
                sqlx::query!(
                    "INSERT INTO meetings (offering_id, section, audience, day, starts, ends, lab)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)",
                    id, section, audience, day, starts, ends, lab
                )
                .execute(&mut *tx)
                .await
                .unwrap_or_else(|e| panic!("[term] failed adding meeting for {code}: {e}"));
            }
            count += 1;
        }
        println!("[term] {count} timetabled courses");
    }

    tx.commit().await.expect("failed to commit");
    for w in &warnings { println!("[term] warning: {w}"); }
}

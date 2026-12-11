use axum::{extract::{Query, State}, http::StatusCode, Json};
use serde::Deserialize;
use crate::{auth::session::AuthUser, error::AppError, models::{offering::Season, plan::{self, Plan, SavePicks}}, state::AppState};

#[derive(Deserialize)]
pub struct TermQuery {
    season: Option<Season>,
    year: Option<i16>,
}

pub async fn get(
    State(s): State<AppState>,
    user: AuthUser,
    Query(q): Query<TermQuery>,
) -> Result<Json<Plan>, AppError> {
    let term = q.season.zip(q.year);
    Ok(Json(plan::get(&s.pool, &user.id, term).await?))
}

pub async fn save(
    State(s): State<AppState>,
    user: AuthUser,
    Json(body): Json<SavePicks>,
) -> Result<StatusCode, AppError> {
    plan::save(&s.pool, &user.id, body).await?;
    Ok(StatusCode::NO_CONTENT)
}

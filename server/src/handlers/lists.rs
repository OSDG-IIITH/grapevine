use axum::{extract::{Path, Query, State}, Json};
use serde::Deserialize;
use crate::{error::AppError, models::{list, offering::Season}, state::AppState};

#[derive(Deserialize)]
pub struct TermQuery {
    season: Option<Season>,
    year: Option<i16>,
}

pub async fn list(State(s): State<AppState>) -> Result<Json<Vec<list::ListLean>>, AppError> {
    Ok(Json(list::list(&s.pool).await?))
}

pub async fn get(
    State(s): State<AppState>,
    Path(slug): Path<String>,
    Query(q): Query<TermQuery>,
) -> Result<Json<list::ListDetail>, AppError> {
    Ok(Json(list::get(&s.pool, &slug, q.season, q.year).await?))
}

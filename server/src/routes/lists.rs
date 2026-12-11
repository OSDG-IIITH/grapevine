use axum::{routing::get, Router};
use crate::{handlers::lists, state::AppState};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/lists", get(lists::list))
        .route("/lists/:slug", get(lists::get))
}

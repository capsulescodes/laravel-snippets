use laravel::prelude::*;

pub async fn show() -> impl IntoResponse {
    "I'm a teapot".with_status(StatusCode::IM_A_TEAPOT)
}

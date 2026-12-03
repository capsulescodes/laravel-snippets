use laravel::prelude::*;

pub async fn stripe(request: Request) -> laravel::Result<Json<serde_json::Value>> {
    let event: serde_json::Value = request.json()?;

    Ok(Json(event))
}

pub async fn github() -> &'static str {
    "GitHub webhook handled"
}

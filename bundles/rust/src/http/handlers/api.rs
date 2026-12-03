use laravel::prelude::*;

use crate::models::User;

pub mod posts;

pub async fn me(request: Request) -> laravel::Result<Json<User>> {
    request.bearer_token().or_abort(401)?;

    Ok(Json(User::find_or_fail(1).await?))
}

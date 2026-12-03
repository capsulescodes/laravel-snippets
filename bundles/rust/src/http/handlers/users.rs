pub mod posts;

use laravel::prelude::*;

use crate::models::User;

pub async fn index() -> laravel::Result<Json<Vec<User>>> {
    Ok(Json(User::all().await?))
}

pub async fn store() -> Redirect {
    redirect!(index)
}

pub async fn show(user: User) -> String {
    user.name
}

pub async fn me(Authenticated(user): Authenticated<User>) -> String {
    user.name.clone()
}

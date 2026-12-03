use laravel::prelude::*;

use crate::models::{Post, User};

pub async fn index(user: User) -> laravel::Result<Json<Vec<Post>>> {
    Ok(Json(user.posts().get().await?))
}

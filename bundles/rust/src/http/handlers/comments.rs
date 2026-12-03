use laravel::prelude::*;

use crate::models::{Comment, Post};

pub async fn index(post: Post) -> laravel::Result<Json<Vec<Comment>>> {
    Ok(Json(post.comments().get().await?))
}

pub async fn show(post: Post, comment: Comment) -> String {
    format!("{} on {}", comment.body, post.title)
}

use laravel::prelude::*;

use crate::models::Post;

pub async fn index() -> laravel::Result<Json<Vec<Post>>> {
    Ok(Json(Post::all().await?))
}

pub async fn create() -> &'static str {
    "Create a post"
}

pub async fn store() -> Redirect {
    redirect!(index)
}

pub async fn show(post: Post) -> String {
    post.title
}

pub async fn update(post: Post) -> Redirect {
    redirect!(show, &post)
}

pub async fn destroy(post: Post) -> Redirect {
    redirect!(index)
}

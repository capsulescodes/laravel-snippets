use laravel::http::{Created, NoContent};
use laravel::model::create;
use laravel::prelude::*;

use crate::http::inputs::StorePost;
use crate::models::{Post, User};

pub async fn store(form: Valid<StorePost>) -> laravel::Result<Created<Post>> {
    let user = User::find_or_fail(1).await?;

    let post = create!(Post {
        user_id: user.id,
        title: &form.title,
    })
    .await?;

    Ok(Created(post))
}

pub async fn destroy(post: Post) -> laravel::Result<NoContent> {
    post.delete().await?;

    Ok(NoContent)
}

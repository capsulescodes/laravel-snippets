pub mod comments;

use laravel::prelude::*;

use crate::models::Photo;

pub async fn index() -> laravel::Result<Json<Vec<Photo>>> {
    Ok(Json(Photo::all().await?))
}

pub async fn create() -> &'static str {
    "Create a photo"
}

pub async fn store() -> Redirect {
    redirect!(index)
}

pub async fn show(photo: Photo) -> String {
    photo.title
}

pub async fn edit(photo: Photo) -> String {
    format!("Edit {}", photo.title)
}

pub async fn update(photo: Photo) -> Redirect {
    redirect!(show, &photo)
}

pub async fn destroy(photo: Photo) -> Redirect {
    redirect!(index)
}

use crate::models::{Comment, Photo};

pub async fn show(photo: Photo, comment: Comment) -> String {
    format!("{} on {}", comment.body, photo.title)
}

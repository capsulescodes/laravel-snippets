use crate::models::Post;

pub async fn show(post: Post) -> String {
    post.title
}

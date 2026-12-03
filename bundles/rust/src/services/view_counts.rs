use std::collections::HashMap;
use std::sync::Mutex;

use laravel::model::update;

use crate::models::Post;

#[derive(Default)]
pub struct ViewCounts {
    counts: Mutex<HashMap<i64, i64>>,
}

impl ViewCounts {
    pub async fn flush(&self) -> laravel::Result<()> {
        let counts = std::mem::take(&mut *self.counts.lock().unwrap_or_else(|error| error.into_inner()));

        for (post_id, count) in counts {
            let mut post = Post::find_or_fail(post_id).await?;
            let views = post.views + count;

            update!(post { views: views }).await?;
        }

        Ok(())
    }
}

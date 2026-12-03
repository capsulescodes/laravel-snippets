use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct ReleasePodcast {
    pub podcast_id: i64,
}

#[job]
impl ReleasePodcast {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct TranscribePodcast {
    pub podcast_id: i64,
}

#[job]
impl TranscribePodcast {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

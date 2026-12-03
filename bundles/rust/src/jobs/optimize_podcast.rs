use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct OptimizePodcast {
    pub podcast_id: i64,
}

#[job]
impl OptimizePodcast {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

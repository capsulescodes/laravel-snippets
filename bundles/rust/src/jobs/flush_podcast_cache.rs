use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct FlushPodcastCache;

#[job]
impl FlushPodcastCache {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct SendReleaseNotification {
    pub podcast_id: i64,
}

#[job]
impl SendReleaseNotification {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct NotifySubscriber {
    pub podcast_id: i64,
    pub subscriber_id: i64,
}

#[job]
impl NotifySubscriber {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

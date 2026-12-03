use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct SendWeeklyDigest;

#[job]
impl SendWeeklyDigest {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

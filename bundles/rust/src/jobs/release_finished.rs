use laravel::queue::{Queueable, callback};

#[derive(Queueable)]
pub struct ReleaseFinished;

#[callback]
impl ReleaseFinished {
    async fn then(self) -> laravel::Result<()> {
        Ok(())
    }
}

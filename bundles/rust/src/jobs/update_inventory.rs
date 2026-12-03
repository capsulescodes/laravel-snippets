use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct UpdateInventory {
    pub order_id: i64,
}

#[job]
impl UpdateInventory {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

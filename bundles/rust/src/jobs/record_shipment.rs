use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct RecordShipment {
    pub order_id: i64,
}

#[job]
impl RecordShipment {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

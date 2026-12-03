use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct ShipOrder {
    pub order_id: i64,
}

#[job]
impl ShipOrder {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

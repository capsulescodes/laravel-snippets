use laravel::model::update;
use laravel::queue::Queueable;
use laravel::workflow::{Run, workflow};
use serde::{Deserialize, Serialize};

use crate::models::Order;

#[derive(Debug, Serialize, Deserialize)]
pub struct Charge {
    pub id: String,
}

#[derive(Queueable)]
pub struct ChargeOrder {
    pub order_id: i64,
}

#[workflow]
impl ChargeOrder {
    async fn handle(self, run: &Run) -> laravel::Result<Charge> {
        let charge = run.wait_for::<Charge>(format!("orders.{}.charged", self.order_id)).await?;

        run.step("mark the order paid", self.mark_paid()).await?;

        Ok(charge)
    }
}

impl ChargeOrder {
    async fn mark_paid(&self) -> laravel::Result<()> {
        let mut order = Order::find_or_fail(self.order_id).await?;

        update!(order { paid: true }).await?;

        Ok(())
    }
}

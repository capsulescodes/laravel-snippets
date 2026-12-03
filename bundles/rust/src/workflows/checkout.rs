use laravel::model::update;
use laravel::queue::Queueable;
use laravel::workflow::{Run, workflow};
use serde::{Deserialize, Serialize};

use crate::models::Order;

#[derive(Debug, Serialize, Deserialize)]
pub struct Receipt {
    pub id: String,
}

#[derive(Queueable)]
pub struct Checkout {
    pub order_id: i64,
}

#[workflow]
impl Checkout {
    async fn handle(self, run: &Run) -> laravel::Result<Receipt> {
        run.step("charge card", self.charge_card()).await
    }
}

impl Checkout {
    pub async fn charge_card(&self) -> laravel::Result<Receipt> {
        let mut order = Order::find_or_fail(self.order_id).await?;

        update!(order { paid: true }).await?;

        Ok(Receipt { id: format!("re_{}", order.id) })
    }
}

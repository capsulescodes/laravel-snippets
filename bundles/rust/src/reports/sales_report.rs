use crate::models::Order;

#[derive(Debug)]
pub struct SalesReport {
    pub total: i64,
}

impl SalesReport {
    pub async fn build() -> laravel::Result<Self> {
        let orders = Order::all().await?;

        Ok(Self { total: orders.iter().map(|order| order.total).sum() })
    }
}

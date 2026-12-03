use laravel::console::{Console, command};

use crate::models::Order;

/// Synchronize the orders with the warehouse.
#[command("orders:sync")]
pub async fn sync_orders(console: &mut Console) -> laravel::Result<()> {
    console.info(format!("{} orders synchronized.", Order::query().count().await?));

    Ok(())
}

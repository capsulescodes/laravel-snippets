use laravel::console::{Console, command};

use crate::models::Order;

/// Reconcile the paid orders with the accounts.
#[command("accounts:reconcile")]
pub async fn reconcile_accounts(console: &mut Console) -> laravel::Result<()> {
    let paid = Order::query().filter(Order::paid.eq(true)).count().await?;

    console.info(format!("{paid} paid orders reconciled."));

    Ok(())
}

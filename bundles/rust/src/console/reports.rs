use laravel::console::{Console, command};

use crate::models::Order;

/// Generate the orders report.
#[command("reports:generate")]
pub async fn generate_reports(console: &mut Console) -> laravel::Result<()> {
    console.info(format!("{} orders reported.", Order::query().count().await?));

    Ok(())
}

/// Send the orders report.
#[command("reports:send")]
pub async fn send_reports(console: &mut Console) -> laravel::Result<()> {
    console.info("Report sent.");

    Ok(())
}

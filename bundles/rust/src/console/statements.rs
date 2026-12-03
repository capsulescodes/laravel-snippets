use laravel::console::{Console, command};

/// Send the account statements.
#[command("statements:send")]
pub async fn send_statements(console: &mut Console) -> laravel::Result<()> {
    console.info("Statements sent.");

    Ok(())
}

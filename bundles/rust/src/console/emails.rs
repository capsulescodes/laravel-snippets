use laravel::console::{Console, command};

/// Send the pending emails.
#[command("emails:send")]
pub async fn send_emails(
    /// The name of the only user to email.
    user: Option<String>,
    /// Send the emails that were already sent again.
    #[arg(long)]
    force: bool,
    console: &mut Console,
) -> laravel::Result<()> {
    console.info(format!("Emails sent to {}.", user.as_deref().unwrap_or("every user")));

    Ok(())
}

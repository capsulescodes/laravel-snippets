use laravel::model::update;
use laravel::slack::{self, Interaction};
use serde::{Deserialize, Serialize};

use crate::models::{Invoice, User};

#[derive(Serialize, Deserialize)]
pub struct Refund {
    pub invoice_id: i64,
}

#[slack::action]
impl Refund {
    async fn handle(self, interaction: &Interaction) -> laravel::Result<()> {
        let user = User::first_where(User::slack_id.eq(interaction.user_id())).await?;

        let Some(user) = user else {
            return interaction.reply("Connect your Slack account to refund invoices.").await;
        };

        if !user.is_admin {
            return interaction.reply("Only admins can refund invoices.").await;
        }

        let mut invoice = Invoice::find_or_fail(self.invoice_id).await?;

        update!(invoice { refunded_at: laravel::now() }).await?;

        let message = slack::markdown!(
            "Invoice #{} refunded by {}",
            self.invoice_id,
            slack::mention(interaction.user_id()),
        );

        interaction.update(message).await
    }
}

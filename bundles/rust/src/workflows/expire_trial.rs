use laravel::mail;
use laravel::queue::Queueable;
use laravel::time::{Timestamp, ToSpan};
use laravel::workflow::{Run, workflow};

use crate::mail::TrialReminder;
use crate::models::User;

#[derive(Queueable)]
pub struct ExpireTrial {
    pub user_id: i64,
    pub trial_ends_at: Timestamp,
}

#[workflow]
impl ExpireTrial {
    async fn handle(self, run: &Run) -> laravel::Result<()> {
        run.sleep(1.days()).await?;

        run.step("send reminder", self.send_reminder(1)).await?;

        run.sleep_until(self.trial_ends_at).await
    }
}

impl ExpireTrial {
    pub async fn send_reminder(&self, day: i64) -> laravel::Result<()> {
        let user = User::find_or_fail(self.user_id).await?;

        mail::to(&user.email).send(TrialReminder { name: user.name, day }).await?;

        Ok(())
    }
}

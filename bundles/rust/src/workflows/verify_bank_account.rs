use laravel::queue::Queueable;
use laravel::workflow::{Run, workflow};

#[derive(Queueable)]
pub struct VerifyBankAccount {
    pub account_id: i64,
}

#[workflow]
impl VerifyBankAccount {
    async fn handle(self, run: &Run) -> laravel::Result<bool> {
        run.step("verify the account", async { Ok(self.account_id > 0) }).await
    }
}

use laravel::queue::Queueable;
use laravel::time::ToSpan;
use laravel::workflow::{Run, Token, workflow};
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub enum Decision {
    Approved,
    Rejected { reason: String },
}

pub fn decision(expense_id: i64) -> Token<Decision> {
    Token::new(format!("expenses.{expense_id}.decision"))
}

#[derive(Queueable)]
pub struct ApproveExpense {
    pub expense_id: i64,
}

#[workflow]
impl ApproveExpense {
    async fn handle(self, run: &Run) -> laravel::Result<()> {
        run.step("ask the manager", self.ask_manager()).await?;

        let decision = run.wait_for(decision(self.expense_id)).timeout(3.days()).await?;

        match decision {
            Some(Decision::Approved) => run.step("pay out", self.pay_out()).await,
            Some(Decision::Rejected { reason }) => run.step("notify the employee", self.reject(&reason)).await,
            None => Ok(()),
        }
    }
}

impl ApproveExpense {
    pub async fn ask_manager(&self) -> laravel::Result<()> {
        tracing::info!(expense_id = self.expense_id, "asking the manager");

        Ok(())
    }

    pub async fn pay_out(&self) -> laravel::Result<()> {
        tracing::info!(expense_id = self.expense_id, "paying out");

        Ok(())
    }

    pub async fn reject(&self, reason: &str) -> laravel::Result<()> {
        tracing::info!(expense_id = self.expense_id, reason, "notifying the employee");

        Ok(())
    }
}

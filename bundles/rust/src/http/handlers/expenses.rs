use laravel::prelude::*;
use laravel::workflow::{Resume, Resumed};

use crate::workflows::Decision;

pub async fn decided(Params(expense_id): Params<i64>, resume: Resume<Decision>) -> String {
    if resume.outcome == Resumed::NotFound {
        return format!("Expense {expense_id} was already decided.");
    }

    format!("Expense {expense_id}: {:?}", resume.value)
}

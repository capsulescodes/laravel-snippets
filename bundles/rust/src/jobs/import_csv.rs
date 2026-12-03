use std::ops::RangeInclusive;

use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct ImportCsv {
    pub import_id: i64,
    pub rows: RangeInclusive<i64>,
}

#[job]
impl ImportCsv {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

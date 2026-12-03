use laravel::queue::Queueable;
use laravel::workflow::{Run, workflow};

#[derive(Queueable)]
pub struct BookTrip {
    pub trip_id: i64,
}

#[workflow]
impl BookTrip {
    async fn handle(self, run: &Run) -> laravel::Result<()> {
        let flight = run.step("book flight", self.book_flight()).await?;

        if let Err(error) = run.step("book hotel", self.book_hotel()).await {
            run.step("cancel flight", self.cancel_flight(&flight)).await?;

            return Err(error);
        }

        Ok(())
    }
}

impl BookTrip {
    pub async fn book_flight(&self) -> laravel::Result<String> {
        Ok(format!("FL-{}", self.trip_id))
    }

    pub async fn book_hotel(&self) -> laravel::Result<String> {
        Ok(format!("HT-{}", self.trip_id))
    }

    pub async fn cancel_flight(&self, flight: &str) -> laravel::Result<()> {
        tracing::info!(trip_id = self.trip_id, flight, "cancelling the flight");

        Ok(())
    }
}

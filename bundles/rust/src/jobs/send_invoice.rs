use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct SendInvoice;

#[job]
impl SendInvoice {
    async fn handle(self) -> laravel::Result<()> {
        Ok(())
    }
}

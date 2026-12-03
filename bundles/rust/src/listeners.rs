use laravel::event::{Event, listener};
use laravel::mail;

use crate::events::OrderPlaced;
use crate::mail::OrderReceipt;

#[listener(queued, queue = "emails")]
pub async fn send_receipt(event: Event<OrderPlaced>) -> laravel::Result<()> {
    mail::to(&event.email)
        .send(OrderReceipt {
            order_id: event.order_id,
        })
        .await?;

    Ok(())
}

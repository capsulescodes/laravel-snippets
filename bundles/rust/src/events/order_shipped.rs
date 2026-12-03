use laravel::event::Event;
use serde::Deserialize;

#[derive(Event, Deserialize)]
#[event(broadcast(private = "orders.{order_id}"))]
pub struct OrderShipped {
    pub order_id: i64,
    pub tracking_number: String,
    pub(crate) internal_note: String,
}

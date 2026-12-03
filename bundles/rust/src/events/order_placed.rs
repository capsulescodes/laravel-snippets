use laravel::event::Event;
use laravel::queue::Queueable;

#[derive(Event, Queueable)]
pub struct OrderPlaced {
    pub order_id: i64,
    pub email: String,
    pub total: i64,
}

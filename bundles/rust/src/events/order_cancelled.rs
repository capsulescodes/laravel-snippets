use laravel::event::Event;

#[derive(Event)]
pub struct OrderCancelled {
    pub order_id: i64,
}

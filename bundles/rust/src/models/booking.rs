use laravel::model::model;
use laravel::time::Timestamp;
use laravel::time::civil::Date;

#[model]
pub struct Booking {
    pub id: i64,
    pub room_id: i64,
    pub starts_on: Date,
    pub ends_on: Date,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

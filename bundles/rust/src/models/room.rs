use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Room {
    pub id: i64,
    pub name: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

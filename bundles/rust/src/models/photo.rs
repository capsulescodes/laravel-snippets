use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Photo {
    pub id: i64,
    pub title: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

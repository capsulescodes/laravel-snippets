use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Export {
    pub id: i64,
    #[default]
    pub percent: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

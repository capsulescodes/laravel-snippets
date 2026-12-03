use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Deployment {
    pub id: i64,
    pub environment_id: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

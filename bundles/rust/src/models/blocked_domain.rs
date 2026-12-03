use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct BlockedDomain {
    pub id: i64,
    pub domain: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

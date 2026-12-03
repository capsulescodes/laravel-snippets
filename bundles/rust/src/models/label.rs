use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Label {
    pub id: i64,
    pub project_id: i64,
    pub name: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

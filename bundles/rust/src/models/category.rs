use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Category {
    pub id: i64,
    pub name: String,
    #[default]
    pub locked: bool,
    pub archived_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

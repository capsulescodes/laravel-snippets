use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Import {
    pub id: i64,
    pub total_rows: i64,
    #[default]
    pub completed: bool,
    pub failure: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

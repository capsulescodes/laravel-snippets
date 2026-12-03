use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Podcast {
    pub id: i64,
    pub title: String,
    #[default]
    pub uploaded: bool,
    #[default]
    pub transcribed: bool,
    #[default]
    pub archived: bool,
    pub failure: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

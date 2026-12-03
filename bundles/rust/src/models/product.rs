use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Product {
    pub id: i64,
    pub name: String,
    #[default]
    pub summary: String,
    #[default]
    pub stock: i64,
    #[default]
    pub image_url: String,
    #[default]
    pub image_alt: String,
    pub published_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

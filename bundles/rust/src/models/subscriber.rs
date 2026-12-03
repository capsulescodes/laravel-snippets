use laravel::model::model;

#[model]
pub struct Subscriber {
    pub id: i64,
    pub podcast_id: Option<i64>,
    pub email: String,
}

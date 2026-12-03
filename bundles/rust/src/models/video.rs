use laravel::model::model;

#[model]
pub struct Video {
    pub id: i64,
    pub name: String,
}

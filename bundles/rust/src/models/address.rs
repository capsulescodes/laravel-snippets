use laravel::model::model;

#[model]
pub struct Address {
    pub id: i64,
    pub kind: String,
    pub line_1: String,
    pub city: String,
    pub state: String,
    pub postcode: String,
}

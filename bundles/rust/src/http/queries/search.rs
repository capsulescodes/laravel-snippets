#[laravel::query]
pub struct Search {
    #[default]
    pub q: String,
    pub fragment: Option<String>,
}

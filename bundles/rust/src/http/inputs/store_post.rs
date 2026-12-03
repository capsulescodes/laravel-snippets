#[laravel::input]
#[validate(anyone)]
pub struct StorePost {
    #[validate(required)]
    pub title: String,
}

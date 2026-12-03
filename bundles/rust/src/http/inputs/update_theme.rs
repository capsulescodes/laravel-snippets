#[laravel::input]
#[validate(anyone)]
pub struct UpdateTheme {
    #[validate(required)]
    pub theme: String,
}

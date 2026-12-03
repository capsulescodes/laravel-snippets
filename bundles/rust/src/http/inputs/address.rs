#[laravel::input]
pub struct Address {
    #[validate(required, max_length(255))]
    pub street: String,
    #[validate(required)]
    pub city: String,
    pub country: String,
    #[validate(required_if(country, "US"))]
    pub postal_code: Option<String>,
}

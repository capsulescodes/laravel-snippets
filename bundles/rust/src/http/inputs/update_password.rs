#[laravel::input]
#[validate(anyone, form = "password")]
pub struct UpdatePassword {
    #[validate(required, min_length(8))]
    pub password: String,
}

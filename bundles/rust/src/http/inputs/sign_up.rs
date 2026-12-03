use laravel::hash::Password;

#[laravel::input]
#[validate(anyone)]
pub struct SignUp {
    #[validate(required)]
    pub name: String,
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
}

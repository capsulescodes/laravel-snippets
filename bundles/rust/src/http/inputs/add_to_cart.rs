#[laravel::input]
#[validate(anyone)]
pub struct AddToCart {
    #[validate(required)]
    pub product: u64,
}

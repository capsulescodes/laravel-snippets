use laravel::prelude::*;

use crate::models::Product;

#[laravel::input]
pub struct OrderItem {
    #[validate(required, exists(Product::id))]
    pub product_id: i64,
    #[validate(required, min_value(1))]
    pub quantity: u32,
}

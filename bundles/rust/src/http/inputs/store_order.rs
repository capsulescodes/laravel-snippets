use crate::http::inputs::OrderItem;

#[laravel::input]
#[validate(authenticated)]
pub struct StoreOrder {
    #[validate(required, max_items(50))]
    pub items: Vec<OrderItem>,
    #[validate(max_items(10), distinct, each(required, max_length(50)))]
    pub tags: Vec<String>,
}

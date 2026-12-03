use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct GiftCard {
    pub id: i64,
    pub order_id: i64,
    pub amount: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

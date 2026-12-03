use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Order {
    pub id: i64,
    pub user_id: i64,
    pub total: i64,
    #[default]
    pub status: String,
    #[default]
    pub shipped: bool,
    #[default]
    pub paid: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

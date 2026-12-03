use std::sync::Arc;
use std::sync::atomic::{AtomicU64, Ordering};

use crate::models::User;
use crate::services::stripe::Stripe;

pub struct Checkout {
    stripe: Arc<Stripe>,
    orders: AtomicU64,
}

impl Checkout {
    pub fn new(stripe: Arc<Stripe>) -> Self {
        Self { stripe, orders: AtomicU64::new(0) }
    }

    pub async fn pay(&self, user: &User, cents: u64) -> laravel::Result<()> {
        self.stripe.charge(cents).await?;
        self.orders.fetch_add(1, Ordering::Relaxed);

        tracing::info!(user.id = user.id, cents, "Checkout complete");

        Ok(())
    }
}

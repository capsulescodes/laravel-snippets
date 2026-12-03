use laravel::mail::{Mailable, Message};
use laravel::prelude::*;

use crate::http::handlers::orders;
use crate::models::Order;

pub struct OrderShipped {
    pub order: Order,
    pub url: String,
}

impl OrderShipped {
    pub fn new(order: Order) -> laravel::Result<Self> {
        let url = route!(orders::show, &order)?;

        Ok(Self { order, url })
    }
}

impl Mailable for OrderShipped {
    fn build(&self) -> laravel::Result<Message> {
        Ok(Message::new()
            .subject("Your order has shipped")
            .html(format!(
                "<p>Order #{} is on its way.</p><p><a href=\"{}\">Track your order</a></p>",
                self.order.id, self.url
            ))
            .text(format!("Order #{} is on its way.\n\nTrack your order: {}", self.order.id, self.url)))
    }
}

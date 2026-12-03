use laravel::mail::{Mailable, Message};

pub struct OrderReceipt {
    pub order_id: i64,
}

impl Mailable for OrderReceipt {
    fn build(&self) -> laravel::Result<Message> {
        Ok(Message::new().subject(format!("Receipt for order #{}", self.order_id)).text(format!("Thank you for order #{}.", self.order_id)))
    }
}

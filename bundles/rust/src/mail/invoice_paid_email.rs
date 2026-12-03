use laravel::mail::{Mailable, Message};

pub struct InvoicePaidEmail {
    pub name: String,
    pub invoice_id: i64,
}

impl Mailable for InvoicePaidEmail {
    fn build(&self) -> laravel::Result<Message> {
        Ok(Message::new()
            .subject(format!("Invoice #{} is paid", self.invoice_id))
            .text(format!("Hello {}, invoice #{} is paid.", self.name, self.invoice_id)))
    }
}

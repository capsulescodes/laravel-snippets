use laravel::mail::Mailable;
use laravel::notification;
use laravel::prelude::*;
use laravel::slack::{Button, Message, Section};

use crate::http::handlers::invoices;
use crate::mail::InvoicePaidEmail;
use crate::models::{Invoice, Team, User};

pub struct InvoicePaid {
    pub invoice: Invoice,
}

#[notification]
impl InvoicePaid {
    fn mail(&self, user: &User) -> impl Mailable {
        InvoicePaidEmail { name: user.name.clone(), invoice_id: self.invoice.id }
    }

    fn sms(&self, _user: &User) -> String {
        format!("Invoice #{} is paid. Thanks!", self.invoice.id)
    }
}

#[notification]
impl InvoicePaid {
    fn slack(&self, _team: &Team) -> laravel::Result<Message> {
        let url = route!(invoices::show, &self.invoice)?;
        let amount = format!("${:.2}", self.invoice.total as f64 / 100.0);

        Ok(Message::new(format!("Invoice #{} is paid", self.invoice.id))
            .section(Section::new("Invoice paid.").field("Amount", amount))
            .actions([Button::link("View invoice", url)]))
    }
}

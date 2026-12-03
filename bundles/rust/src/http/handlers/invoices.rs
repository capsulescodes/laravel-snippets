use laravel::prelude::*;

use crate::models::Invoice;

pub async fn index() -> &'static str {
    "Invoices"
}

pub async fn show(invoice: Invoice) -> Json<Invoice> {
    Json(invoice)
}

pub async fn download(Params(invoice): Params<u64>) -> String {
    format!("Download of invoice {invoice}")
}

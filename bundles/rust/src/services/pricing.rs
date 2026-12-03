pub struct Pricing {
    tax_rate: f64,
}

impl Pricing {
    pub fn new(tax_rate: f64) -> Self {
        Self { tax_rate }
    }
}

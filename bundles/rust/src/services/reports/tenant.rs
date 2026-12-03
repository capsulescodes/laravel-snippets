pub struct TenantReports {
    tenant: Option<String>,
}

impl TenantReports {
    pub fn new(tenant: Option<String>) -> Self {
        Self { tenant }
    }
}

use laravel::http::client::Client;
use laravel::prelude::*;

pub struct ReportsClient {
    http: Client,
}

impl ReportsClient {
    pub fn new() -> Self {
        Self {
            http: Client::new().timeout(60.seconds()).user_agent("Acme Reports/1.0"),
        }
    }

    pub async fn monthly(&self) -> laravel::Result<String> {
        let response = self.http.get("https://reports.example.com/monthly").ensure_successful().await?;

        Ok(response.text().into_owned())
    }
}

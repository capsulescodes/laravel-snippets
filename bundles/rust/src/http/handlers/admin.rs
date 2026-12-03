pub mod posts;
pub mod users;

pub async fn dashboard() -> &'static str {
    "Admin dashboard"
}

pub async fn status() -> &'static str {
    "Admin status"
}

pub async fn reports() -> &'static str {
    "Admin reports"
}

pub async fn billing() -> &'static str {
    "Admin billing"
}

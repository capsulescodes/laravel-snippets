use laravel::prelude::*;

pub mod v1;
pub mod v2;

pub async fn index() -> laravel::Result<Response> {
    v2::index().await
}

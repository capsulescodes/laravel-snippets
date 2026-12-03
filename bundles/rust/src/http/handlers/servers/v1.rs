use laravel::prelude::*;

pub async fn index() -> laravel::Result<Response> {
    Ok(Response::new("Servers v1"))
}

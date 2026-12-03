use laravel::http::{Next, Request, Response, middleware};

#[middleware]
pub async fn verify_stripe_signature(request: Request, next: Next) -> laravel::Result<Response> {
    if request.header("stripe-signature").is_none() {
        laravel::abort!(400);
    }

    Ok(next.run(request).await)
}

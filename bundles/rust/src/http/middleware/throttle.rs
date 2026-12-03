use laravel::auth::Auth;
use laravel::http::middleware::Throttle;
use laravel::http::{Middleware, Next, middleware};
use laravel::prelude::*;

use crate::models::{Team, User};

#[middleware]
pub async fn throttle_api(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    let Some(user) = auth.user().await? else {
        return Throttle::per_minute(10).handle(request, next).await;
    };

    let team = Team::find_or_fail(user.team_id).await?;

    Throttle::per_minute(team.api_requests_per_minute)
        .by(format!("team:{}", team.id))
        .handle(request, next)
        .await
}

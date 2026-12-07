use laravel::db;
use laravel::prelude::*;
use laravel::testing::MakesHttpRequests;

use crate::models::{Order, Podcast, Post, User};
use crate::{application, sandbox, snippets};

pub async fn run(Params(snippet): Params<String>, request: Request) -> laravel::Result<Response> {
    #[cfg(panic = "abort")]
    sandbox::record();

    sandbox::values(request.uri().query());

    if let Some(output) = snippets::defined(&snippet) {
        return Ok(Response::new(output));
    }

    if let Some(error) = snippets::failed(&snippet) {
        return Ok(Response::new(error).with_status(422));
    }

    let response = application::testing().try_create()?.get(format!("/snippets/{snippet}/output")).await;

    if let Some(refusal) = sandbox::refusal() {
        return Ok(Response::new(refusal).with_status(422));
    }

    Ok(Response::new(response.text()).with_status(response.status()))
}

pub async fn output(Params(snippet): Params<String>, request: Request) -> laravel::Result<Response> {
    for disk in ["local", "public"] {
        laravel::storage::fake(disk)?;
    }

    let _http = laravel::http::client::fake();
    let _processes = laravel::process::fake();
    let _queue = laravel::queue::fake();
    let _events = laravel::event::fake();
    let _broadcasts = laravel::broadcast::fake();
    let _notifications = laravel::notification::fake();
    let _mail = laravel::mail::fake();
    let _sms = laravel::sms::fake();

    let user = User::find_or_fail(1).await?;
    let post = Post::find_or_fail(1).await?;
    let order = Order::query().with(Order::user).find_or_fail(1).await?;
    let podcast = Podcast::find_or_fail(1).await?;

    let result = db::transaction(async |tx| {
        Ok(match snippets::run(&snippet, user, post, order, podcast, request, tx) {
            Some(future) => Some(future.await),
            None => None,
        })
    })
    .await?;

    Ok(match result.or_abort(404)? {
        Ok(response) => response,
        Err(error) => Response::new(format!("{error:?}")).with_status(422),
    })
}

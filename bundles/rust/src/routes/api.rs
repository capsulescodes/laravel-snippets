use laravel::prelude::*;

use crate::handlers;
use crate::http::handlers::api;

pub fn routes(route: &mut Router) {
    route.get("/snippets/{snippet}", handlers::run);

    route.get("/me", api::me);
    route.post("/posts", api::posts::store);
    route.delete("/posts/{post}", api::posts::destroy);
}

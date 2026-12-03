use laravel::prelude::*;

use crate::http::handlers::status;

pub fn routes(route: &mut Router) {
    route.get("/debug/status", status::show);
}

use laravel::http::middleware::Throttle;
use laravel::prelude::*;
use laravel::routing::resource;

use crate::handlers;
use crate::http::handlers::{
    admin, archive, articles, auth, blog, cart, checkout, comments, dashboard, expenses, home, imports, invoices,
    messages, newsletter, orders, photos, posts, settings, teapot, theme, tour, users, verification, webhooks,
};

pub fn routes(route: &mut Router) {
    route.get("/snippets/{snippet}/output", handlers::output);

    route.get("/", home::show);
    route.get("/dashboard", dashboard::show);

    route.get("/posts", posts::index);
    route.get("/posts/create", posts::create);
    route.post("/posts", posts::store);
    route.get("/posts/{post}", posts::show);
    route.put("/posts/{post}", posts::update);
    route.delete("/posts/{post}", posts::destroy);
    route.get("/blog/{post:slug}", blog::show);
    route.get("/posts/{post}/comments", comments::index);
    route.get("/posts/{post}/comments/{comment}", comments::show);

    route.get("/users", users::index);
    route.post("/users", users::store);
    route.get("/users/me", users::me);
    route.get("/users/{user}", users::show);

    resource!(photos);

    route.get("/orders/{order}", orders::show);
    route.post("/orders/{order}/ship", orders::ship);

    route.post("/imports", imports::store);

    route.get("/expenses/{expense}/decided", expenses::decided);

    route.get("/archive/{year?}/{month?}", archive::show);
    route.get("/articles/{category}", articles::by_category);
    route.get("/invoices/{invoice}", invoices::show);
    route.get("/invoices/{invoice}/download", invoices::download);
    route.post("/messages", messages::store).middleware(Throttle::per_minute(60));
    route.get("/unsubscribe/{user}", newsletter::unsubscribe);

    route.get("/admin", admin::dashboard);
    route.get("/admin/status", admin::status);
    route.get("/admin/reports", admin::reports);
    route.get("/admin/billing", admin::billing);
    route.get("/admin/users", admin::users::index);
    route.get("/admin/posts/{post}", admin::posts::show);

    route.post("/theme", theme::update);
    route.post("/tour/dismiss", tour::dismiss);

    route.post("/login", auth::login);
    route.post("/sign-up", auth::sign_up);
    route.get("/verify-email/{id}/{hash}", verification::verify);

    route.get("/settings", settings::show);
    route.post("/settings/theme", settings::theme);
    route.post("/settings/password", settings::password);

    route.post("/cart", cart::store);
    route.post("/checkout", checkout::store);
    route.post("/webhooks/stripe", webhooks::stripe);
    route.get("/custom", teapot::show);
}

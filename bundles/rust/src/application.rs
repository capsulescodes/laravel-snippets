use laravel::config::sms::Telnyx;
use laravel::foundation::ApplicationBuilder;
use laravel::model;
use laravel::prelude::*;

use crate::console::PublishPost;
use crate::http::middleware::HandleInertiaRequests;
use crate::models::User;
use crate::{routes, seeders};

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_config(|config, env| {
            let key: String = env.get("TELNYX_ALERTS_KEY").unwrap_or_default();

            config.sms.add_sender(
                "alerts",
                Telnyx::new(key)
                    .messaging_profile_id("40017f8e-49bd-4f6a-a7a2-9c1b5d7a2f61")
                    .from("+15555550150"),
            );
        })
        .with_migrations(laravel::db::migrations!("database/migrations"))
        .with_commands(|commands, _| {
            commands.add::<PublishPost>();
        })
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(laravel::inertia::middleware(HandleInertiaRequests));
            });
        })
        .with_routing(|routing, _| {
            routing.api(routes::api::routes);
            routing.web(routes::web::routes);
        })
}

pub fn testing() -> ApplicationBuilder {
    configure()
        .for_testing(".")
        .with_env("DATABASE_URL", "sqlite::memory:")
        .refresh_database()
        .seed(seeders::database)
}

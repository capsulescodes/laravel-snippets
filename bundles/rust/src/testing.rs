use laravel::Application;

pub use crate::application::testing as configure;

pub fn create() -> Application {
    crate::application::configure()
        .for_testing(".")
        .with_env("DATABASE_URL", "sqlite::memory:")
        .refresh_database()
        .create()
}

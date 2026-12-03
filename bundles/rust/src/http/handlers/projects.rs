use laravel::prelude::*;

pub async fn index() -> &'static str {
    "Projects"
}

pub async fn store() -> Redirect {
    redirect!(index)
}

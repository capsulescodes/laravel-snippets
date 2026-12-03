use laravel::prelude::*;

pub async fn show() -> &'static str {
    "Profile"
}

pub async fn edit() -> &'static str {
    "Edit the profile"
}

pub async fn update() -> Redirect {
    redirect!(show)
}

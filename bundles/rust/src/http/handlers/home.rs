use laravel::prelude::*;

pub async fn show(request: Request) -> String {
    let theme = request.cookie("theme").unwrap_or_else(|| "light".to_owned());

    format!("Your theme is {theme}")
}

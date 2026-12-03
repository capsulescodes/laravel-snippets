use laravel::prelude::*;

pub async fn dismiss() -> Redirect {
    Redirect::back().without_cookie("tour")
}

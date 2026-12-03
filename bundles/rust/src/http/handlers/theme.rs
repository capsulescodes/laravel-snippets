use laravel::prelude::*;

use crate::http::inputs::UpdateTheme;

pub async fn update(form: Valid<UpdateTheme>) -> Redirect {
    Redirect::back().with_cookie(("theme", form.theme.clone()))
}

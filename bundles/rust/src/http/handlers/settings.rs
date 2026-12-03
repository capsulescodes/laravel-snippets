use laravel::prelude::*;

use crate::http::inputs::{UpdatePassword, UpdateTheme};

pub async fn show(session: Session) -> String {
    let theme: String = session.get("theme").unwrap_or_else(|| "light".to_owned());

    format!("{} theme", theme.title())
}

pub async fn theme(session: Session, form: Valid<UpdateTheme>) -> Redirect {
    session.put("theme", &form.theme);

    Redirect::back()
}

pub async fn password(form: Valid<UpdatePassword>) -> Redirect {
    Redirect::back()
}

use laravel::prelude::*;

use crate::http::inputs::AddToCart;

pub async fn store(session: Session, form: Valid<AddToCart>) -> Redirect {
    let mut cart: Vec<u64> = session.get("cart").unwrap_or_default();

    cart.push(form.product);
    session.put("cart", cart);

    Redirect::back()
}

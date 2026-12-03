use laravel::prelude::*;

pub async fn store(session: Session) -> Redirect {
    session.forget("coupon");
    session.flash("status", "Order placed!");

    Redirect::to("/orders")
}

use laravel::prelude::*;
use laravel::queue;

use crate::jobs::{RecordShipment, ShipOrder, UpdateInventory};
use crate::models::Order;

pub async fn index() -> &'static str {
    "Orders"
}

pub async fn show(order: Order) -> Json<Order> {
    Json(order)
}

pub async fn ship(Params(order_id): Params<i64>) -> laravel::Result<Redirect> {
    queue::chain((
        ShipOrder { order_id },
        RecordShipment { order_id },
        UpdateInventory { order_id },
    ))
    .await?;

    Ok(Redirect::back())
}

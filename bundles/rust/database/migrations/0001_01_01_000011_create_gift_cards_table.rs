use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("gift_cards", |table| {
            table.id();
            table.foreign_id("order_id").constrained().cascade_on_delete();
            table.big_integer("amount");
            table.timestamps();
        })
        .await
}

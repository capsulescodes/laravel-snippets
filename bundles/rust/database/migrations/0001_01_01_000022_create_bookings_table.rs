use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("bookings", |table| {
            table.id();
            table.foreign_id("room_id");
            table.date("starts_on");
            table.date("ends_on");
            table.timestamps();
        })
        .await
}

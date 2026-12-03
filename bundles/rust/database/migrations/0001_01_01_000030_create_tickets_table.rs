use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tickets", |table| {
            table.id();
            table.string("priority");
            table.timestamp("created_at");
        })
        .await
}

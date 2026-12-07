use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("reviews", |table| {
            table.id();
            table.integer("stars");
        })
        .await
}

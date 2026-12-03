use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("videos", |table| {
            table.id();
            table.string("name");
        })
        .await
}

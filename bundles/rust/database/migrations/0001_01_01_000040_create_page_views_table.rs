use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("page_views", |table| {
            table.id();
            table.string("path").unique();
            table.big_integer("views").default(0);
        })
        .await
}

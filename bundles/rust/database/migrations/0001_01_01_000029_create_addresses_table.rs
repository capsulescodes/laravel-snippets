use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("addresses", |table| {
            table.id();
            table.string("kind");
            table.string("line_1");
            table.string("city");
            table.string("state");
            table.string("postcode");
        })
        .await
}

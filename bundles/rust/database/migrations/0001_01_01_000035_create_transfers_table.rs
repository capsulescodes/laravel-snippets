use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("transfers", |table| {
            table.id();
            table.big_integer("from_id");
            table.big_integer("to_id");
            table.big_integer("amount");
        })
        .await
}

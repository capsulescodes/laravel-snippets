use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("archived_users", |table| {
            table.big_integer("user_id");
            table.string("email");
        })
        .await
}

use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("blocked_domains", |table| {
            table.id();
            table.string("domain");
            table.timestamps();
        })
        .await
}

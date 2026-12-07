use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("exports", |table| {
            table.id();
            table.big_integer("percent").default(0);
            table.timestamp("started_at").nullable();
            table.timestamps();
        })
        .await
}

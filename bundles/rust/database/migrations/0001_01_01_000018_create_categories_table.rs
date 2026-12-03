use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("categories", |table| {
            table.id();
            table.string("name");
            table.boolean("locked").default(false);
            table.timestamp("archived_at").nullable();
            table.timestamps();
        })
        .await
}

use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("podcasts", |table| {
            table.id();
            table.string("title");
            table.boolean("uploaded").default(false);
            table.boolean("transcribed").default(false);
            table.boolean("archived").default(false);
            table.string("failure").nullable();
            table.timestamps();
        })
        .await
}

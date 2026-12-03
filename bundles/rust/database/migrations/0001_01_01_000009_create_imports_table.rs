use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("imports", |table| {
            table.id();
            table.big_integer("total_rows");
            table.boolean("completed").default(false);
            table.string("failure").nullable();
            table.timestamps();
        })
        .await
}

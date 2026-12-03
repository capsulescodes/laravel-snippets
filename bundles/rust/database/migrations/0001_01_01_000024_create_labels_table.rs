use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("labels", |table| {
            table.id();
            table.foreign_id("project_id");
            table.string("name");
            table.timestamps();
        })
        .await
}

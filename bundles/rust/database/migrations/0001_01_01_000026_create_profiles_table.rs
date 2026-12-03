use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("profiles", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.text("bio").nullable();
            table.timestamps();
        })
        .await
}

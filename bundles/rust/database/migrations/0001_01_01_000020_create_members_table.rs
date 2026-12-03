use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("members", |table| {
            table.id();
            table.foreign_id("team_id");
            table.string("email");
            table.timestamps();
        })
        .await
}

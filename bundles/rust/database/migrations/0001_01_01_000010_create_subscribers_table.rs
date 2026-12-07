use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("subscribers", |table| {
            table.id();
            table.foreign_id("podcast_id").nullable().constrained().cascade_on_delete();
            table.string("email").unique();
            table.boolean("subscribed").default(true);
            table.string("email_address").default("");
            table.string("nickname").nullable();
        })
        .await
}

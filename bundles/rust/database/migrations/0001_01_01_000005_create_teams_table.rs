use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("teams", |table| {
            table.id();
            table.string("name");
            table.string("slack_channel_id").nullable();
            table.string("slack_bot_token").nullable();
            table.big_integer("seats").default(0);
            table.integer("api_requests_per_minute").default(60);
            table.big_integer("projects_count").default(0);
            table.big_integer("project_limit").default(0);
            table.timestamps();
        })
        .await
}

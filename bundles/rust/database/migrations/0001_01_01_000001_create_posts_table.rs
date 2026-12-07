use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("posts", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("title");
            table.string("slug").nullable();
            table.text("body").nullable();
            table.string("category").default("");
            table.big_integer("votes").default(0);
            table.big_integer("views").default(0);
            table.boolean("published").default(true);
            table.timestamp("published_at").nullable();
            table.boolean("featured").default(false);
            table.string("status").default("draft");
            table.json("options").default("{}");
            table.big_integer("score").default(0);
            table.date("published_on").nullable();
            table.timestamps();
        })
        .await
}

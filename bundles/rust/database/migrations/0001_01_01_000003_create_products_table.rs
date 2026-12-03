use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("products", |table| {
            table.id();
            table.string("name");
            table.text("summary").default("");
            table.big_integer("stock").default(0);
            table.string("image_url").default("");
            table.string("image_alt").default("");
            table.timestamp("published_at").nullable();
            table.timestamps();
        })
        .await
}

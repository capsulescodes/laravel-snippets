use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("orders", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.big_integer("total");
            table.string("status").default("pending");
            table.boolean("shipped").default(false);
            table.boolean("paid").default(false);
            table.json("payment_method").nullable();
            table.date("ships_on").nullable();
            table.timestamp("paid_at").nullable();
            table.timestamps();
        })
        .await
}

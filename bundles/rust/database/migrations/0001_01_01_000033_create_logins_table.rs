use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("logins", |table| {
            table.string("id");
            table.string("trace_id").nullable();
            table.string("ip_address");
        })
        .await
}

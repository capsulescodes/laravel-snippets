use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("users", |table| {
            table.id();
            table.string("name");
            table.string("email").unique();
            table.timestamp("email_verified_at").nullable();
            table.string("password");
            table.remember_token();
            table.big_integer("votes").default(0);
            table.boolean("active").default(false);
            table.text("bio").nullable();
            table.json("preferences").default(r#"{"theme":"light","notifications":true}"#);
            table.boolean("banned").default(false);
            table.boolean("archived").default(false);
            table.string("role").default("member");
            table.json("options").default(r#"{"language":"en","theme":"light"}"#);
            table.string("legacy_flags").nullable();
            table.text("legacy_notes").nullable();
            table.boolean("is_admin").default(false);
            table.boolean("is_premium").default(false);
            table.boolean("is_staff").default(false);
            table.string("country").nullable();
            table.big_integer("team_id").default(0);
            table.string("phone").nullable();
            table.text("github_token").nullable();
            table.string("api_token").nullable();
            table.string("slack_id").nullable();
            table.timestamps();
        })
        .await
}

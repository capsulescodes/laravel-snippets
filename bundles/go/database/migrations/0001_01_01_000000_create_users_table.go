package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createUsersTable(ctx context.Context) error {
	return schema.Create(ctx, "users", func(table *schema.Blueprint) {
		table.ID()
		table.BigInteger("team_id").Default(0)
		table.String("name")
		table.String("email").Unique()
		table.Timestamp("email_verified_at").Nullable()
		table.String("password")
		table.String("phone").Default("")
		table.Boolean("is_admin").Default(false)
		table.Boolean("is_staff").Default(false)
		table.Boolean("is_premium").Default(false)
		table.Boolean("sms_alerts").Default(false)
		table.Timestamp("suspended_at").Nullable()
		table.String("provider").Nullable()
		table.String("provider_id").Nullable()
		table.Text("github_token").Nullable()
		table.String("slack_id").Nullable()
		table.String("api_token").Nullable()
		table.RememberToken()
		table.Timestamps()
	})
}

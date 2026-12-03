package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createTeamsTable(ctx context.Context) error {
	return schema.Create(ctx, "teams", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.String("slug").Default("")
		table.String("redis_url").Default("")
		table.BigInteger("seats").Default(0)
		table.BigInteger("projects_count").Default(0)
		table.BigInteger("project_limit").Default(0)
		table.Integer("api_requests_per_minute").Default(60)
		table.String("slack_channel_id").Default("")
		table.Text("slack_bot_token").Nullable()
	})
}

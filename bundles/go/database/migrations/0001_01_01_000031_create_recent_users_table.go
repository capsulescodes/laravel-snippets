package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createRecentUsersTable(ctx context.Context) error {
	return schema.Create(ctx, "recent_users", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.Timestamps()
	})
}

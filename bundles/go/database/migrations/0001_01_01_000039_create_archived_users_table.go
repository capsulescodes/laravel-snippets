package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createArchivedUsersTable(ctx context.Context) error {
	return schema.Create(ctx, "archived_users", func(table *schema.Blueprint) {
		table.BigInteger("user_id")
		table.String("email")
	})
}

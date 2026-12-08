package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createLoginsTable(ctx context.Context) error {
	return schema.Create(ctx, "logins", func(table *schema.Blueprint) {
		table.String("id").Primary()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("ip_address")
		table.Timestamp("created_at").Nullable()
	})
}

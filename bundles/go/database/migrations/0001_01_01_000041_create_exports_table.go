package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createExportsTable(ctx context.Context) error {
	return schema.Create(ctx, "exports", func(table *schema.Blueprint) {
		table.ID()
		table.Timestamp("started_at").Nullable()
		table.Timestamps()
	})
}

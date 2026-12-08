package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createPageViewsTable(ctx context.Context) error {
	return schema.Create(ctx, "page_views", func(table *schema.Blueprint) {
		table.ID()
		table.String("path").Unique()
		table.BigInteger("views").Default(0)
	})
}

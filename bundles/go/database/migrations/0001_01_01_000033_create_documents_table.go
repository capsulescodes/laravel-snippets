package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createDocumentsTable(ctx context.Context) error {
	return schema.Create(ctx, "documents", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("team_id").Constrained().CascadeOnDelete()
		table.String("title")
	})
}

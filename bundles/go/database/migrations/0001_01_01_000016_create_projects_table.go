package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createProjectsTable(ctx context.Context) error {
	return schema.Create(ctx, "projects", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("team_id").Constrained().CascadeOnDelete()
		table.String("name")
	})
}

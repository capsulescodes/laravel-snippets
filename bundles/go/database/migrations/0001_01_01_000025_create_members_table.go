package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createMembersTable(ctx context.Context) error {
	return schema.Create(ctx, "members", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("team_id").Constrained().CascadeOnDelete()
		table.String("email")
	})
}

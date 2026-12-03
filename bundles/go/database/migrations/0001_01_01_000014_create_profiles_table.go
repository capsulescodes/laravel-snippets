package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createProfilesTable(ctx context.Context) error {
	return schema.Create(ctx, "profiles", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.Text("bio")
	})
}

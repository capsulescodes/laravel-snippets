package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createRoleUserTable(ctx context.Context) error {
	return schema.Create(ctx, "role_user", func(table *schema.Blueprint) {
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.ForeignID("role_id").Constrained().CascadeOnDelete()
		table.String("level").Default("member")
		table.Timestamps()

		table.Unique("user_id", "role_id")
	})
}

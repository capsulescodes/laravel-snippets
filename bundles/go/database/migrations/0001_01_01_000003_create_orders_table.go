package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createOrdersTable(ctx context.Context) error {
	return schema.Create(ctx, "orders", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("email").Default("")
		table.BigInteger("total")
		table.String("status").Default("pending")
		table.Text("legacy_notes").Nullable()
		table.Timestamps()
	})
}

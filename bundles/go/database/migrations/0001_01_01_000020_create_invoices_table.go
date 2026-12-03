package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createInvoicesTable(ctx context.Context) error {
	return schema.Create(ctx, "invoices", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.BigInteger("total").Default(0)
		table.Timestamp("due_at")
		table.Date("due_on")
		table.Date("paid_on").Nullable()
		table.Timestamp("refunded_at").Nullable()
		table.Timestamps()
	})
}

package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createRefundsTable(ctx context.Context) error {
	return schema.Create(ctx, "refunds", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("order_id").Constrained().CascadeOnDelete()
		table.BigInteger("amount")
	})
}

package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createReservationsTable(ctx context.Context) error {
	return schema.Create(ctx, "reservations", func(table *schema.Blueprint) {
		table.ID()
		table.BigInteger("order_id")
		table.Timestamps()
	})
}

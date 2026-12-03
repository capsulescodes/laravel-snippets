package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createTicketsTable(ctx context.Context) error {
	return schema.Create(ctx, "tickets", func(table *schema.Blueprint) {
		table.ID()
		table.String("status")
	})
}

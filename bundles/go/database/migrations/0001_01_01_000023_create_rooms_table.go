package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createRoomsTable(ctx context.Context) error {
	return schema.Create(ctx, "rooms", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
	})
}

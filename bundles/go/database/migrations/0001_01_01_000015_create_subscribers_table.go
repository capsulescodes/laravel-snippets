package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createSubscribersTable(ctx context.Context) error {
	return schema.Create(ctx, "subscribers", func(table *schema.Blueprint) {
		table.ID()
		table.String("email")
		table.Boolean("subscribed").Default(true)
	})
}

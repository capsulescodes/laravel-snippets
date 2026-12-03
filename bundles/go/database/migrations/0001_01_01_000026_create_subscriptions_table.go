package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createSubscriptionsTable(ctx context.Context) error {
	return schema.Create(ctx, "subscriptions", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("plan")
	})
}

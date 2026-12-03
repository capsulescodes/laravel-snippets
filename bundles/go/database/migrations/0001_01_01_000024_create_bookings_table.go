package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createBookingsTable(ctx context.Context) error {
	return schema.Create(ctx, "bookings", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("room_id").Constrained().CascadeOnDelete()
		table.Date("starts_on")
		table.Date("ends_on")
	})
}

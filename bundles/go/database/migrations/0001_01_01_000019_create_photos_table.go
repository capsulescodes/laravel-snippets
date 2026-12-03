package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createPhotosTable(ctx context.Context) error {
	return schema.Create(ctx, "photos", func(table *schema.Blueprint) {
		table.ID()
		table.String("title")
	})
}

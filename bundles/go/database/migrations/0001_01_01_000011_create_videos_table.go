package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createVideosTable(ctx context.Context) error {
	return schema.Create(ctx, "videos", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
	})
}

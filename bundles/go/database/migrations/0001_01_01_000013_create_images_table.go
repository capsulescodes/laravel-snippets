package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createImagesTable(ctx context.Context) error {
	return schema.Create(ctx, "images", func(table *schema.Blueprint) {
		table.ID()
		table.String("url")
		table.Morphs("imageable")
	})
}

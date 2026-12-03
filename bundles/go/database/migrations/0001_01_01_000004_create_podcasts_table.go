package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createPodcastsTable(ctx context.Context) error {
	return schema.Create(ctx, "podcasts", func(table *schema.Blueprint) {
		table.ID()
		table.String("title")
		table.Boolean("transcribed").Default(false)
		table.Timestamps()
	})
}

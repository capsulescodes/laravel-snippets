package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createPostsTable(ctx context.Context) error {
	return schema.Create(ctx, "posts", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("title")
		table.String("slug").Default("")
		table.Text("body").Nullable()
		table.String("summary").Default("")
		table.String("image_url").Default("")
		table.String("image_alt").Default("")
		table.String("category").Default("")
		table.String("status").Default("draft")
		table.BigInteger("votes").Default(0)
		table.Boolean("published").Default(false)
		table.Boolean("featured").Default(false)
		table.Timestamp("published_at").Nullable()
		table.Timestamps()
	})
}

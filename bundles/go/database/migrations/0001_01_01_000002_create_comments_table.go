package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createCommentsTable(ctx context.Context) error {
	return schema.Create(ctx, "comments", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("post_id").Constrained().CascadeOnDelete()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.Text("body")
		table.Boolean("approved").Default(false)
		table.NullableMorphs("commentable")
	})
}

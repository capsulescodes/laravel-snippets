package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createImportsTable(ctx context.Context) error {
	return schema.Create(ctx, "imports", func(table *schema.Blueprint) {
		table.ID()
		table.BigInteger("total_rows")
		table.Boolean("completed").Default(false)
		table.Text("failure").Nullable()
		table.Timestamps()
	})
}

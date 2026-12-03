package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createProductsTable(ctx context.Context) error {
	return schema.Create(ctx, "products", func(table *schema.Blueprint) {
		table.ID()
		table.String("sku").Default("")
		table.String("name")
		table.BigInteger("price").Default(0)
		table.Integer("stock").Default(0)
	})
}

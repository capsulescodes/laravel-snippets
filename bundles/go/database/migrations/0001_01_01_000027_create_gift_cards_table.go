package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createGiftCardsTable(ctx context.Context) error {
	return schema.Create(ctx, "gift_cards", func(table *schema.Blueprint) {
		table.ID()
		table.BigInteger("order_id")
		table.BigInteger("amount")
		table.Timestamps()
	})
}

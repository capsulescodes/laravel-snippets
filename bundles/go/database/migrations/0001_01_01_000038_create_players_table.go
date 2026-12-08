package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createPlayersTable(ctx context.Context) error {
	return schema.Create(ctx, "players", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.BigInteger("score")
		table.BigInteger("season")
	})
}

package commands

import (
	"context"

	"go.laravel.com/console"
)

type SyncOrders struct{}

func (*SyncOrders) Name() string        { return "orders:sync" }
func (*SyncOrders) Description() string { return "Sync the orders" }

func (*SyncOrders) Run(ctx context.Context, c *console.Console) error {
	c.Success("Synced the orders.")

	return nil
}

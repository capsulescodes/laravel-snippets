package commands

import (
	"context"

	"go.laravel.com/console"
)

type ReconcileAccounts struct{}

func (*ReconcileAccounts) Name() string        { return "accounts:reconcile" }
func (*ReconcileAccounts) Description() string { return "Reconcile the accounts" }

func (*ReconcileAccounts) Run(ctx context.Context, c *console.Console) error {
	c.Success("Reconciled the accounts.")

	return nil
}

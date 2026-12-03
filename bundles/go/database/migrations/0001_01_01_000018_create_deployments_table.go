package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createDeploymentsTable(ctx context.Context) error {
	return schema.Create(ctx, "deployments", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("environment_id").Constrained().CascadeOnDelete()
		table.String("commit_hash")
		table.Timestamps()
	})
}

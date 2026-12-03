package commands

import (
	"context"

	"go.laravel.com/console"
)

type GenerateReport struct{}

func (*GenerateReport) Name() string        { return "reports:generate" }
func (*GenerateReport) Description() string { return "Generate the report" }

func (*GenerateReport) Run(ctx context.Context, c *console.Console) error {
	c.Success("Generated the report.")

	return nil
}

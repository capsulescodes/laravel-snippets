package commands

import (
	"context"

	"go.laravel.com/console"
)

type SendReports struct{}

func (*SendReports) Name() string        { return "reports:send" }
func (*SendReports) Description() string { return "Send the reports" }

func (*SendReports) Run(ctx context.Context, c *console.Console) error {
	c.Success("Sent the reports.")

	return nil
}

package commands

import (
	"context"

	"go.laravel.com/console"
)

type SendStatements struct{}

func (*SendStatements) Name() string        { return "statements:send" }
func (*SendStatements) Description() string { return "Send the statements" }

func (*SendStatements) Run(ctx context.Context, c *console.Console) error {
	c.Success("Sent the statements.")

	return nil
}

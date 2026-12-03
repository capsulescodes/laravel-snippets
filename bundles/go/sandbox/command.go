package sandbox

import (
	"context"

	"go.laravel.com/console"
)

type command func(ctx context.Context, c *console.Console) error

func (command) Name() string {
	return "snippet"
}

func (command) Description() string {
	return ""
}

func (run command) Run(ctx context.Context, c *console.Console) error {
	return run(ctx, c)
}

package commands

import (
	"context"
	"flag"

	"go.laravel.com/console"
)

type RunBackup struct {
	disk string
}

func (*RunBackup) Name() string        { return "backup:run" }
func (*RunBackup) Description() string { return "Back up the database" }

func (b *RunBackup) Flags(flags *flag.FlagSet) {
	flags.StringVar(&b.disk, "disk", "local", "Store the backup on this `disk`")
}

func (b *RunBackup) Run(ctx context.Context, c *console.Console) error {
	c.Successf("Stored the backup on the %s disk.", b.disk)

	return nil
}

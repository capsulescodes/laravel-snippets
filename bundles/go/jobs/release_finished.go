package jobs

import (
	"context"
	"log/slog"
)

type ReleaseFinished struct{}

func (c ReleaseFinished) Then(ctx context.Context) error {
	slog.InfoContext(ctx, "release finished")

	return nil
}

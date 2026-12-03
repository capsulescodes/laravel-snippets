package jobs

import (
	"context"
	"log/slog"
)

type PodcastFailed struct {
	PodcastID int64
}

func (c PodcastFailed) Catch(ctx context.Context, err error) error {
	slog.ErrorContext(ctx, "podcast failed", "podcast", c.PodcastID, "error", err)

	return nil
}

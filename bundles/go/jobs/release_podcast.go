package jobs

import "context"

type ReleasePodcast struct {
	PodcastID int64
}

func (j ReleasePodcast) Handle(ctx context.Context) error {
	return nil
}

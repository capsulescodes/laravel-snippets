package jobs

import "context"

type UpdatePodcastFeed struct {
	PodcastID int64
}

func (j UpdatePodcastFeed) Handle(ctx context.Context) error {
	return nil
}

package jobs

import "context"

type TranscribePodcast struct {
	PodcastID int64
}

func (j TranscribePodcast) Handle(ctx context.Context) error {
	return nil
}

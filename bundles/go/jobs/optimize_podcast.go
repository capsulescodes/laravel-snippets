package jobs

import "context"

type OptimizePodcast struct {
	PodcastID int64
}

func (j OptimizePodcast) Handle(ctx context.Context) error {
	return nil
}

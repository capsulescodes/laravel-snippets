package jobs

import "context"

type FlushPodcastCache struct{}

func (j FlushPodcastCache) Handle(ctx context.Context) error {
	return nil
}

package jobs

import "context"

type NotifyHosts struct {
	PodcastID int64
}

func (j NotifyHosts) Handle(ctx context.Context) error {
	return nil
}

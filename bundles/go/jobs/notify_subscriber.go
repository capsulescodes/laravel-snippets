package jobs

import "context"

type NotifySubscriber struct {
	PodcastID    int64
	SubscriberID int64
}

func (j NotifySubscriber) Handle(ctx context.Context) error {
	return nil
}

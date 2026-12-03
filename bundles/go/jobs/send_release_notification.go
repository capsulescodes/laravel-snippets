package jobs

import "context"

type SendReleaseNotification struct {
	PodcastID int64
}

func (j SendReleaseNotification) Handle(ctx context.Context) error {
	return nil
}

package jobs

import "context"

type SendWeeklyDigest struct{}

func (j SendWeeklyDigest) Handle(ctx context.Context) error {
	return nil
}

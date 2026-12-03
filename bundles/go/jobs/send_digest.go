package jobs

import "context"

type SendDigest struct {
	Plan string
}

func (j SendDigest) Handle(ctx context.Context) error {
	return nil
}

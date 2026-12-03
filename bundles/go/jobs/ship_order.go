package jobs

import "context"

type ShipOrder struct {
	OrderID int64
}

func (j ShipOrder) Handle(ctx context.Context) error {
	return nil
}

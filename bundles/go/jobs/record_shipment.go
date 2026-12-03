package jobs

import "context"

type RecordShipment struct {
	OrderID int64
}

func (j RecordShipment) Handle(ctx context.Context) error {
	return nil
}

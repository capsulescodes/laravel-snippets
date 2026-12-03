package jobs

import "context"

type UpdateInventory struct {
	OrderID int64
}

func (j UpdateInventory) Handle(ctx context.Context) error {
	return nil
}

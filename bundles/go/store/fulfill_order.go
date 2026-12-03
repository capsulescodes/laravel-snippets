package store

import (
	"context"
	"strconv"
)

type FulfillOrder struct {
	OrderID int64
}

func (j FulfillOrder) Handle(ctx context.Context) error {
	_, err := ShipOrder(ctx, strconv.FormatInt(j.OrderID, 10))

	return err
}

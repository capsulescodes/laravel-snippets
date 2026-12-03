package store

import (
	"context"

	"go.laravel.com/event"
	"go.laravel.com/model"

	"app/events"
	"app/models"
)

func ShipOrder(ctx context.Context, id string) (models.Order, error) {
	order, err := model.Find[models.Order](ctx, id)
	if err != nil {
		return models.Order{}, err
	}

	return order, event.Dispatch(ctx, events.OrderShipped{OrderID: order.ID})
}

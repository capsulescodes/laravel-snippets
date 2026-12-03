package workflows

import (
	"context"
	"fmt"

	"go.laravel.com/model"
	"go.laravel.com/workflow"

	"app/models"
	"app/services"
)

type Charge struct {
	ID string `json:"id"`
}

type ChargeOrder struct {
	OrderID int64 `json:"order_id"`
}

func ChargedFor(orderID int64) workflow.Token[Charge] {
	return workflow.Token[Charge](fmt.Sprintf("orders.%d.charged", orderID))
}

func (c ChargeOrder) Handle(run *workflow.Run) (Charge, error) {
	if err := run.Do("request charge", c.requestCharge); err != nil {
		return Charge{}, err
	}

	return run.WaitFor(ChargedFor(c.OrderID))
}

func (c ChargeOrder) requestCharge(ctx context.Context) error {
	order, err := model.Find[models.Order](ctx, c.OrderID)
	if err != nil {
		return err
	}

	return services.From(ctx).Billing.Charge(ctx, order.Total)
}

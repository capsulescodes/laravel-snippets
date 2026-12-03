package workflows

import (
	"context"
	"fmt"

	"go.laravel.com/mail"
	"go.laravel.com/model"
	"go.laravel.com/workflow"

	"app/mails"
	"app/models"
	"app/services"
)

type Receipt struct {
	ChargeID string `json:"charge_id"`
}

type Checkout struct {
	OrderID int64 `json:"order_id"`
}

func (c Checkout) Handle(run *workflow.Run) (Receipt, error) {
	receipt, err := run.Step("charge card", c.chargeCard)
	if err != nil {
		return Receipt{}, err
	}

	if err := run.Do("send receipt", c.sendReceipt); err != nil {
		return Receipt{}, err
	}

	return receipt, nil
}

func (c Checkout) chargeCard(ctx context.Context) (Receipt, error) {
	order, err := model.Find[models.Order](ctx, c.OrderID)
	if err != nil {
		return Receipt{}, err
	}

	if err := services.From(ctx).Billing.Charge(ctx, order.Total); err != nil {
		return Receipt{}, err
	}

	return Receipt{ChargeID: fmt.Sprintf("ch_%d", order.ID)}, nil
}

func (c Checkout) sendReceipt(ctx context.Context) error {
	order, err := model.Find[models.Order](ctx, c.OrderID)
	if err != nil {
		return err
	}

	user, err := model.Find[models.User](ctx, order.UserID)
	if err != nil {
		return err
	}

	return mail.To(user).Send(ctx, mails.OrderReceipt{OrderID: order.ID})
}

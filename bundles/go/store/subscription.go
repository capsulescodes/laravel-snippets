package store

import (
	"context"

	"go.laravel.com/model"

	"app/models"
)

func HasSubscription(ctx context.Context, userID int64) (bool, error) {
	return model.Query[models.Subscription]().WhereEq("user_id", userID).Exists(ctx)
}

func PlanOf(ctx context.Context, userID int64) (string, error) {
	subscription, err := model.Query[models.Subscription]().WhereEq("user_id", userID).First(ctx)
	if err != nil {
		return "", err
	}

	return subscription.Plan, nil
}

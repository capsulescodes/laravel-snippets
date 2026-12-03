package features

import (
	"context"

	"go.laravel.com/feature"

	"app/models"
)

type ButtonColor string

const (
	BlueSapphire ButtonColor = "blue-sapphire"
	SeafoamGreen ButtonColor = "seafoam-green"
	TartOrange   ButtonColor = "tart-orange"
)

var PurchaseButton = feature.Define(
	"purchase-button",
	func(ctx context.Context, user *models.User) (ButtonColor, error) {
		colors := []ButtonColor{BlueSapphire, SeafoamGreen, TartOrange}

		return colors[user.ID%3], nil
	},
)

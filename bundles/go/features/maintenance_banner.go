package features

import (
	"context"

	"go.laravel.com/feature"
)

var MaintenanceBanner = feature.Define(
	"maintenance_banner",
	func(ctx context.Context, _ feature.Global) (bool, error) {
		return false, nil
	},
)

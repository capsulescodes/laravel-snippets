package webhooks

import (
	"context"

	"go.laravel.com/httpclient"
)

func OrderShipped(ctx context.Context, id int64) error {
	_, err := httpclient.JSON(map[string]int64{"order": id}).
		EnsureSuccessful().
		Post(ctx, "https://hooks.example.com/order-shipped")

	return err
}

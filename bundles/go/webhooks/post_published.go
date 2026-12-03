package webhooks

import (
	"context"

	"go.laravel.com/httpclient"
)

func PostPublished(ctx context.Context, id int64) error {
	_, err := httpclient.JSON(map[string]int64{"post": id}).
		EnsureSuccessful().
		Post(ctx, "https://hooks.example.com/post-published")

	return err
}

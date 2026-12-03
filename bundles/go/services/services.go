package services

import (
	"context"
	"time"

	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/httpclient"

	"app/billing"
	"app/geo"
)

type Services struct {
	Billing     *billing.Client
	Geocoder    geo.Geocoder
	Stripe      Stripe
	GitHubToken string
	OpenAIKey   string
	Reports     *httpclient.Client
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		Billing: billing.NewClient(
			env.String("STRIPE_KEY", ""),
			env.String("BILLING_CURRENCY", "usd"),
		),
		Geocoder: geo.NewMapbox(env.String("MAPBOX_TOKEN", "")),
		Stripe: Stripe{
			Key:     env.String("STRIPE_KEY", ""),
			Timeout: time.Duration(env.Int("STRIPE_TIMEOUT", 10)) * time.Second,
		},
		GitHubToken: env.String("GITHUB_TOKEN", ""),
		OpenAIKey:   env.String("OPENAI_API_KEY", ""),
		Reports: httpclient.BaseURL("https://reports.example.com").
			Timeout(60 * time.Second).
			UserAgent("Acme Reports/1.0").
			EnsureSuccessful(),
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}

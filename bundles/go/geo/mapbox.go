package geo

import (
	"context"

	"go.laravel.com/httpclient"
)

type Mapbox struct {
	token string
}

func NewMapbox(token string) *Mapbox {
	return &Mapbox{token: token}
}

func (m *Mapbox) Locate(ctx context.Context, address string) (Coordinates, error) {
	return httpclient.QueryParam("access_token", m.token).
		QueryParam("q", address).
		EnsureSuccessful().
		GetJSON[Coordinates](ctx, "https://api.mapbox.com/search/geocode/v6/forward")
}

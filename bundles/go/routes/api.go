package routes

import (
	"go.laravel.com/config"
	"go.laravel.com/middleware"
	"go.laravel.com/routing"

	"app/features"
	"app/handlers/apiposts"
	"app/handlers/messages"
	"app/handlers/servers"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Post("/posts", apiposts.Store)
	route.Delete("/posts/{post}", apiposts.Destroy)

	route.Post("/messages", messages.Store).
		Middleware(middleware.ThrottlePerMinute(60))

	route.Middleware(middleware.RequireFeature(features.NewAPI)).
		Get("/servers", servers.Index)
}

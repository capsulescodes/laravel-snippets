package main

import (
	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/routing"

	"app/bootstrap"
)

func main() {
	options := bootstrap.Options()
	options.Routes.API = api

	laravel.Run(options)
}

func api(route *routing.Router, cfg *config.Config) {
	route.Get("/snippets/{snippet}", run)
}

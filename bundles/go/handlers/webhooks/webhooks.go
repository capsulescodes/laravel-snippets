package webhooks

import "go.laravel.com/web"

func Stripe(r *web.Request) *web.Response {
	return web.JSON(map[string]bool{"received": true})
}

func GitHub(r *web.Request) *web.Response {
	return web.NoContent()
}

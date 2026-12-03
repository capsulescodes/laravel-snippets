package webhooks

import "go.laravel.com/web"

func Stripe(r *web.Request) *web.Response {
	return web.NoContent()
}

func GitHub(r *web.Request) *web.Response {
	return web.NoContent()
}

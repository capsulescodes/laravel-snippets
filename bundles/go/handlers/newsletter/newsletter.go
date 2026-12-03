package newsletter

import "go.laravel.com/web"

func Unsubscribe(r *web.Request) *web.Response {
	return web.Text("Unsubscribed")
}

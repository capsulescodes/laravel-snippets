package dashboard

import "go.laravel.com/web"

func Show(r *web.Request) *web.Response {
	return web.Text("Dashboard")
}

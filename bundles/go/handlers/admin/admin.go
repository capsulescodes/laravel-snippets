package admin

import "go.laravel.com/web"

func Dashboard(r *web.Request) *web.Response {
	return web.Text("Admin dashboard")
}

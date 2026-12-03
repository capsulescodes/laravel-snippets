package projects

import "go.laravel.com/web"

func Index(r *web.Request) *web.Response {
	return web.Text("Projects")
}

func Store(r *web.Request) *web.Response {
	return web.Back()
}

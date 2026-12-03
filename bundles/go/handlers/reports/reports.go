package reports

import "go.laravel.com/web"

func Index(r *web.Request) *web.Response {
	return web.Text("Reports")
}

func Store(r *web.Request) *web.Response {
	return web.Back()
}

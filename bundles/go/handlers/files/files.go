package files

import "go.laravel.com/web"

func Show(r *web.Request) *web.Response {
	return web.Text(r.PathValue("path"))
}

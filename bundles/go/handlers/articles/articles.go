package articles

import "go.laravel.com/web"

func Category(r *web.Request) *web.Response {
	return web.Text(r.PathValue("category"))
}

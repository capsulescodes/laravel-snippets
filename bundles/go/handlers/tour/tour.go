package tour

import "go.laravel.com/web"

func Dismiss(r *web.Request) *web.Response {
	return web.NoContent().WithoutCookie("tour")
}

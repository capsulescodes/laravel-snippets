package plans

import "go.laravel.com/web"

func Index(r *web.Request) *web.Response {
	return web.JSON([]string{"free", "team", "enterprise"})
}

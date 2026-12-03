package v1

import "go.laravel.com/web"

func Index(r *web.Request) *web.Response {
	return web.JSON([]string{"forge-1"})
}

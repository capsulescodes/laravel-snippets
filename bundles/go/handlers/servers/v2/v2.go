package v2

import "go.laravel.com/web"

func Index(r *web.Request) *web.Response {
	return web.JSON(map[string][]string{"data": {"forge-1"}})
}

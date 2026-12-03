package status

import "go.laravel.com/web"

func Show(r *web.Request) *web.Response {
	return web.JSON(map[string]string{"status": "ok"})
}

package messages

import "go.laravel.com/web"

func Store(r *web.Request) *web.Response {
	return web.JSON(map[string]string{"status": "sent"})
}

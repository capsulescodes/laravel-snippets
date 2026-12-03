package pages

import (
	"net/http"

	"go.laravel.com/web"
)

func NotFound(r *web.Request) *web.Response {
	return web.Abort(http.StatusNotFound)
}

package teapot

import (
	"net/http"

	"go.laravel.com/web"
)

func Show(r *web.Request) *web.Response {
	return web.Text("I'm a teapot").WithStatus(http.StatusTeapot)
}

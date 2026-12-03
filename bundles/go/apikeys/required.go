package apikeys

import (
	"net/http"

	"go.laravel.com/web"
)

type Required struct{}

func (Required) Handle(r *web.Request, next web.Next) *web.Response {
	if r.Header.Get("X-API-Key") == "" {
		return web.Abort(http.StatusUnauthorized)
	}

	return next(r)
}

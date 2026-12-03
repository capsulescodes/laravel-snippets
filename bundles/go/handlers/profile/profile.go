package profile

import (
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	return web.JSON(r.User[models.User]())
}

func Edit(r *web.Request) *web.Response {
	return web.Text("Edit profile")
}

func Update(r *web.Request) *web.Response {
	return web.Back()
}

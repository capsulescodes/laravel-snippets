package adminusers

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	users, err := model.Query[models.User]().Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(users)
}

func Show(r *web.Request) *web.Response {
	user, err := model.Find[models.User](r, r.PathValue("id"))
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(user)
}

package members

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	members, err := model.Query[models.Member]().Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(members)
}

package adminteams

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	team, err := model.Find[models.Team](r, r.PathValue("id"))
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(team)
}

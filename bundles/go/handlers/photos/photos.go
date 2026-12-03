package photos

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	photos, err := model.Query[models.Photo]().Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(photos)
}

func Create(r *web.Request) *web.Response {
	return web.Text("Create photo")
}

func Store(r *web.Request) *web.Response {
	return web.Back()
}

func Show(r *web.Request) *web.Response {
	photo, err := model.FromRoute[models.Photo](r, "photo")
	if err != nil {
		return web.Fail(err)
	}

	return web.Text(photo.Title)
}

func Edit(r *web.Request) *web.Response {
	return web.Text("Edit photo")
}

func Update(r *web.Request) *web.Response {
	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	return web.NoContent()
}

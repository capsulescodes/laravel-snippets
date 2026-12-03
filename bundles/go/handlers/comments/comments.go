package comments

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	comments, err := model.Query[models.Comment]().Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(comments)
}

func Store(r *web.Request) *web.Response {
	return web.Back()
}

func Show(r *web.Request) *web.Response {
	comment, err := model.FromRoute[models.Comment](r, "comment")
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(comment)
}

func Update(r *web.Request) *web.Response {
	return web.Back()
}

func Destroy(r *web.Request) *web.Response {
	return web.NoContent()
}

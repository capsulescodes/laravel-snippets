package apiposts

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/handlers/posts"
	"app/models"
)

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[posts.StorePost]()
	if err != nil {
		return web.Fail(err)
	}

	post := models.Post{UserID: 1, Title: form.Title, Body: &form.Body}
	if err := model.Create(r, &post); err != nil {
		return web.Fail(err)
	}

	return web.Created(post)
}

func Destroy(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &post); err != nil {
		return web.Fail(err)
	}

	return web.NoContent()
}

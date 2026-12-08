package avatars

import (
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

type UpdateAvatar struct {
	Avatar *web.Upload `json:"avatar"`
}

func (f *UpdateAvatar) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Avatar, rule.Image),
	)
}

func Show(r *web.Request) *web.Response {
	return web.Text("Avatar")
}

func Update(r *web.Request) *web.Response {
	if _, err := r.Validate[UpdateAvatar](); err != nil {
		return web.Fail(err)
	}

	return web.Redirect("/profile")
}

package settings

import (
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

type UpdatePassword struct {
	Password string `json:"password"`
}

func (f *UpdatePassword) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Password, rule.Required, rule.Min(8)),
	)
}

func Show(r *web.Request) *web.Response {
	return web.Text("Settings")
}

func Password(r *web.Request) *web.Response {
	if _, err := r.ValidateIn[UpdatePassword]("password"); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}

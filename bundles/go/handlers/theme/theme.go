package theme

import (
	"net/http"

	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

type StoreTheme struct {
	Theme string `json:"theme"`
}

func (f *StoreTheme) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Theme, rule.Required, rule.In("light", "dark")),
	)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreTheme]()
	if err != nil {
		return web.Fail(err)
	}

	return web.NoContent().WithCookie(&http.Cookie{Name: "theme", Value: form.Theme, Path: "/"})
}

package documents

import (
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

type StoreDocument struct {
	Document *web.Upload `json:"document"`
}

func (f *StoreDocument) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Document, rule.Required, rule.Max(5120)),
	)
}

func Store(r *web.Request) *web.Response {
	if _, err := r.Validate[StoreDocument](); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}

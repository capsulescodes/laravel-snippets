package cart

import (
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

type StoreItem struct {
	Product int `json:"product"`
}

func (f *StoreItem) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Product, rule.Required),
	)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreItem]()
	if err != nil {
		return web.Fail(err)
	}

	cart, _ := r.Session().Value[[]int]("cart")

	r.Session().Put("cart", append(cart, form.Product))

	return web.NoContent()
}

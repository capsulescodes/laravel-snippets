package checkout

import "go.laravel.com/web"

func Store(r *web.Request) *web.Response {
	r.Session().Forget("coupon")

	return web.Redirect("/orders").With("status", "Order placed!")
}

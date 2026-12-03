package avatars

import "go.laravel.com/web"

func Show(r *web.Request) *web.Response {
	return web.Text("Avatar")
}

func Update(r *web.Request) *web.Response {
	return web.Back()
}

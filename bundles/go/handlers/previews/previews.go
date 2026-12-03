package previews

import "go.laravel.com/web"

func WelcomeEmail(r *web.Request) *web.Response {
	return web.Text("Welcome email")
}

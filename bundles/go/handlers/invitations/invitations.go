package invitations

import (
	"go.laravel.com/urls"
	"go.laravel.com/web"
)

func Store(r *web.Request) *web.Response {
	link, err := urls.SignedRoute(r, "invitations.accept", "invitation", 7)
	if err != nil {
		return web.Fail(err)
	}

	return web.Redirect(link)
}

func Accept(r *web.Request) *web.Response {
	return web.Text("Invitation accepted")
}

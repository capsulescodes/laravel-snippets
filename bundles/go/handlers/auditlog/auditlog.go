package auditlog

import "go.laravel.com/web"

func Index(r *web.Request) *web.Response {
	return web.Text("Audit log")
}

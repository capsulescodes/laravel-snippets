package routes

import (
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"

	"app/handlers/articles"
	"app/handlers/comments"
	"app/handlers/dashboard"
	"app/handlers/greetings"
	"app/handlers/invoices"
	"app/handlers/passwords"
	"app/handlers/photos"
	"app/handlers/posts"
	"app/handlers/sessions"
	"app/handlers/sociallogin"
	"app/handlers/users"
	"app/handlers/verification"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/dashboard", dashboard.Show).Name("dashboard")

	route.Get("/articles/{category}", articles.Category).Name("articles.category")

	route.Get("/greeting", greetings.Show).Name("greeting")

	route.Get("/posts", posts.Index).Name("posts.index")
	route.Get("/posts/create", posts.Create).Name("posts.create")
	route.Post("/posts", posts.Store).Name("posts.store")
	route.Get("/posts/{post}", posts.Show).Name("posts.show")
	route.Get("/posts/{post}/comments/{comment}", comments.Show).Name("comments.show")

	route.Resource("photos", routing.Resource{
		Index:   photos.Index,
		Create:  photos.Create,
		Store:   photos.Store,
		Show:    photos.Show,
		Edit:    photos.Edit,
		Update:  photos.Update,
		Destroy: photos.Destroy,
	})

	route.Get("/invoices/{invoice}/download", invoices.Download).Name("invoices.download")
	route.Get("/invoices/{invoice}/pay", invoices.Pay).Name("invoices.pay")

	route.Get("/users", users.Index).Name("users.index")
	route.Post("/users", users.Store).Name("users.store")
	route.Get("/users/me", users.Me).Name("users.me")
	route.Get("/users/{user}", users.Show).Name("users.show")

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store)

		route.Get("/forgot-password", passwords.ShowForgotPassword)
		route.Post("/forgot-password", passwords.SendResetLink)
		route.Get("/reset-password/{token}", passwords.ShowResetPassword).Name("password.reset")
		route.Post("/reset-password", passwords.ResetPassword)

		route.Get("/auth/{provider}/redirect", sociallogin.Redirect)
		route.Get("/auth/{provider}/callback", sociallogin.Callback)
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Get("/email/verify", verification.Notice).Name("verification.notice")
		route.Post("/email/verification-notification", verification.Resend)
		route.Get("/email/verify/{id}/{hash}", verification.Verify).Name("verification.verify")
	})
}

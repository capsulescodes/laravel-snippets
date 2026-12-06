package bootstrap

import (
	laravel "go.laravel.com"
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/actions"
	"app/commands"
	"app/database/migrations"
	"app/database/seeders"
	"app/drivers"
	"app/features"
	"app/inspire"
	"app/jobs"
	"app/listeners"
	"app/models"
	"app/resources"
	"app/routes"
	"app/services"
	"app/workflows"
)

func Options() laravel.Options {
	return laravel.Options{
		Configure: configure,

		Routes: laravel.Routes{
			Web:      routes.Web,
			API:      routes.API,
			Channels: routes.Channels,
			Health:   "/up",
		},
		Views: resources.Views,
		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			m.Web.Append(auth.Session[models.User]{})
			m.Web.Append(inertia.Middleware{
				Share:     share,
				ErrorPage: "Error",
			})
		},

		Drivers:    []db.Driver{drivers.SQLite},
		Migrations: migrations.All,
		Seeders:    seeders.All,
		Morphs:     []any{models.Post{}, models.Video{}, models.User{}},

		Commands: commands.All,
		Schedule: commands.Schedule,

		Listeners: listeners.All,

		Jobs:      jobs.All,
		Workflows: workflows.All,

		SlackActions: actions.All,

		Features: features.All,

		Packages: []laravel.Package{inspire.New()},

		Searchable: []any{models.Document{}, models.Post{}},

		Services: laravel.BuildServices(services.New),
	}
}

func share(r *web.Request) (inertia.Props, error) {
	return inertia.Props{
		"name":   config.From(r).App.Name,
		"status": r.Session().Get("status"),
	}, nil
}

func configure(cfg *config.Config, env *config.Env) {
	cfg.SMS.Senders = map[string]config.Telnyx{
		"alerts": {
			Key:  env.String("TELNYX_ALERTS_KEY", ""),
			From: "+15555550150",
		},
	}
}

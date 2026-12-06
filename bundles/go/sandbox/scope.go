package sandbox

import (
	"context"
	"strings"
	"testing"

	laravel "go.laravel.com"
	"go.laravel.com/auth/social"
	"go.laravel.com/broadcasttest"
	"go.laravel.com/config"
	"go.laravel.com/db"
	"go.laravel.com/laraveltest"
	"go.laravel.com/mailtest"
	"go.laravel.com/notificationtest"
	"go.laravel.com/processtest"
	"go.laravel.com/queuetest"
	"go.laravel.com/routing"
	"go.laravel.com/schedule"
	"go.laravel.com/schema"
	"go.laravel.com/slack"
	"go.laravel.com/smstest"
	"go.laravel.com/web"

	"app/models"
	"app/tests"
)

type Scope struct {
	T       *TB
	Client  *laraveltest.Client
	Request *web.Request
	Context context.Context
	Config  *config.Config
	User    models.User
	Post    models.Post
	Order   models.Order
	Podcast models.Podcast
	Comment models.Comment
	Photo   models.Photo
	Invoice models.Invoice
	Role    models.Role
	Tag     models.Tag
	Video   models.Video
	Project models.Project
	Team    models.Team

	Form        Form
	Profile     *social.Profile
	Interaction *slack.Interaction

	Emails     *mailtest.Fake
	Sent       *notificationtest.Fake
	Texts      *smstest.Fake
	Broadcasts *broadcasttest.Fake
	Processes  *processtest.Fake
	Queued     *queuetest.Fake

	Respond func(response *web.Response)
}

func (scope Scope) Output() *Output {
	return &Output{ctx: scope.Context, respond: scope.Respond}
}

func (scope Scope) Routes(web func(route *routing.Router, cfg *config.Config)) string {
	return scope.command("route:list", func(options *laravel.Options) {
		options.Routes = laravel.Routes{Web: web}
	})
}

func (scope Scope) Schedule(schedule func(ctx context.Context, s *schedule.Schedule)) string {
	return scope.command("schedule:list", func(options *laravel.Options) {
		options.Schedule = schedule
	})
}

func (scope Scope) Console(run command) string {
	return scope.command(run.Name(), func(options *laravel.Options) {
		options.Commands = []laravel.Command{run}
	})
}

func (scope Scope) Table(define func(table *schema.Blueprint)) (string, error) {
	if err := schema.Create(scope.Context, "snippets", define); err != nil {
		return "", err
	}

	statements, err := db.Select[string](scope.Context, "select sql from sqlite_master where tbl_name = ? and sql is not null", "snippets")
	if err != nil {
		return "", err
	}

	return strings.Join(statements, ";\n"), nil
}

func (scope Scope) command(line string, configure func(options *laravel.Options)) string {
	client := tests.New(scope.T, laraveltest.OptionFunc(func(_ testing.TB, options *laravel.Options) {
		configure(options)
	}))

	result := client.Command(line)

	return result.Stdout + result.Stderr
}

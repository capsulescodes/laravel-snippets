package main

import (
	"fmt"
	"net/http"
	"testing"

	laravel "go.laravel.com"
	"go.laravel.com/auth/social"
	"go.laravel.com/broadcasttest"
	"go.laravel.com/config"
	"go.laravel.com/eventtest"
	"go.laravel.com/httpclienttest"
	"go.laravel.com/laraveltest"
	"go.laravel.com/mailtest"
	"go.laravel.com/model"
	"go.laravel.com/notificationtest"
	"go.laravel.com/processtest"
	"go.laravel.com/queuetest"
	"go.laravel.com/routing"
	"go.laravel.com/slack"
	"go.laravel.com/slacktest"
	"go.laravel.com/smstest"
	"go.laravel.com/web"

	"app/models"
	"app/sandbox"
	"app/snippets"
	"app/tests"
)

func run(r *web.Request) (response *web.Response) {
	name := r.PathValue("snippet")

	sandbox.Values(r.URL.Query().Get("values"))

	if output, ok := snippets.Defined[name]; ok {
		return web.Text(output)
	}

	if failure, ok := snippets.Failed[name]; ok {
		return text(failure, http.StatusUnprocessableEntity)
	}

	snippet, ok := snippets.Run[name]
	if !ok {
		return web.Abort(http.StatusNotFound)
	}

	t := sandbox.NewTB()
	defer t.Close()
	defer rescue(&response)

	var client *laraveltest.Client
	var fakes sandbox.Scope

	client = tests.New(t, laraveltest.FakeDisk("local", "public"), laraveltest.OptionFunc(func(_ testing.TB, options *laravel.Options) {
		routes := options.Routes.Web

		options.Routes.Web = func(route *routing.Router, cfg *config.Config) {
			routes(route, cfg)

			route.Get("/snippet", func(r *web.Request) *web.Response {
				return output(r, t, client, fakes, snippet)
			})
		}
	}))

	client.Seed()

	eventtest.New(client)
	httpclienttest.New(client)
	slacktest.New(client)

	fakes = sandbox.Scope{
		Emails:     mailtest.New(client),
		Sent:       notificationtest.New(client),
		Texts:      smstest.New(client),
		Broadcasts: broadcasttest.New(client),
		Processes:  processtest.New(client),
		Queued:     queuetest.New(client),
	}

	result := client.Get("/snippet")

	if refusal := sandbox.Refusal(); refusal != "" {
		return text(refusal, http.StatusUnprocessableEntity)
	}

	return text(result.Body, result.Status)
}

func output(r *web.Request, t *sandbox.TB, client *laraveltest.Client, fakes sandbox.Scope, snippet func(sandbox.Scope) (string, error)) (response *web.Response) {
	defer rescue(&response)

	user, err := model.Find[models.User](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	post, err := model.Find[models.Post](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	order, err := model.Find[models.Order](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	podcast, err := model.Find[models.Podcast](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	comment, err := model.Find[models.Comment](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	photo, err := model.Find[models.Photo](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	role, err := model.Find[models.Role](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	tag, err := model.Find[models.Tag](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	video, err := model.Find[models.Video](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	project, err := model.Find[models.Project](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	team, err := model.Find[models.Team](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	invoice, err := model.Find[models.Invoice](r, 1)
	if err != nil {
		return web.Fail(err)
	}

	var deferred *web.Response

	output, err := snippet(sandbox.Scope{
		T:       t,
		Client:  client,
		Request: r,
		Context: r,
		Config:  config.From(r),
		User:    user,
		Post:    post,
		Order:   order,
		Podcast: podcast,
		Comment: comment,
		Photo:   photo,
		Invoice: invoice,
		Role:    role,
		Tag:     tag,
		Video:   video,
		Project: project,
		Team:    team,

		Form: sandbox.Form{
			Email:    user.Email,
			Password: "password",
			Remember: true,
			Phone:    "+1 555 555 0123",
			PostIDs:  []int64{post.ID},
			TagIDs:   []int64{tag.ID},
			RoleIDs:  []int64{role.ID},
			Body:     "The second comment.",
			Slug:     "laravel",
			Name:     "Laravel",
		},
		Profile:     &social.Profile{Provider: social.GitHub, ID: "1", Name: user.Name, Email: user.Email, EmailVerified: true},
		Interaction: &slack.Interaction{UserID: "U0123ABCDEF", ChannelID: "C0123ABCDEF"},

		Emails:     fakes.Emails,
		Sent:       fakes.Sent,
		Texts:      fakes.Texts,
		Broadcasts: fakes.Broadcasts,
		Processes:  fakes.Processes,
		Queued:     fakes.Queued,

		Respond: func(response *web.Response) { deferred = response },
	})
	if err != nil {
		return text(err.Error(), http.StatusUnprocessableEntity)
	}

	if t.Failed() {
		return text(t.Errors(), http.StatusInternalServerError)
	}

	if deferred != nil {
		return deferred
	}

	return web.Text(output)
}

func rescue(response **web.Response) {
	if recovered := recover(); recovered != nil {
		*response = text(fmt.Sprint(recovered), http.StatusInternalServerError)
	}
}

func text(body string, status int) *web.Response {
	response := web.Text(body)
	response.Status = status

	return response
}

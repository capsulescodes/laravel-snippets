package seeders

import (
	"context"
	"time"

	laravel "go.laravel.com"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", WithoutEvents: true, Run: database},
}

func database(ctx context.Context) error {
	team := models.Team{Name: "Forge", Slug: "forge", RedisURL: "redis://127.0.0.1:6379/1", Seats: 5, ProjectLimit: 10}
	if err := model.Create(ctx, &team); err != nil {
		return err
	}

	user := models.User{TeamID: team.ID, Name: "Taylor Otwell", Email: "taylor@laravel.com", Password: "password"}
	if err := model.Create(ctx, &user); err != nil {
		return err
	}

	post := models.Post{UserID: user.ID, Title: "Hello World", Body: new("The first post."), Summary: "A first look at Laravel for Go.", Published: true}
	if err := model.Create(ctx, &post); err != nil {
		return err
	}

	if err := model.Create(ctx, &models.Comment{PostID: post.ID, UserID: user.ID, Body: "The first comment."}); err != nil {
		return err
	}

	if err := model.Create(ctx, &models.Order{UserID: user.ID, Email: user.Email, Total: 2500}); err != nil {
		return err
	}

	if err := model.Create(ctx, &models.Podcast{Title: "Episode 1"}); err != nil {
		return err
	}

	tag := models.Tag{Slug: "go", Name: "go"}
	if err := model.Create(ctx, &tag); err != nil {
		return err
	}

	if err := model.Attach(ctx, &post, "tags", tag.ID); err != nil {
		return err
	}

	if err := model.Create(ctx, &models.Product{Name: "Desk lamp"}); err != nil {
		return err
	}

	role := models.Role{Name: "admin"}
	if err := model.Create(ctx, &role); err != nil {
		return err
	}

	if err := model.AttachWith(ctx, &user, "roles", map[int64]db.Values{role.ID: {"level": "admin"}}); err != nil {
		return err
	}

	if err := model.Create(ctx, &models.Video{Name: "Laravel for Go"}); err != nil {
		return err
	}

	if err := model.Create(ctx, &models.Subscriber{Email: "taylor@laravel.com"}); err != nil {
		return err
	}

	project := models.Project{TeamID: team.ID, Name: "Laravel"}
	if err := model.Create(ctx, &project); err != nil {
		return err
	}

	environment := models.Environment{ProjectID: project.ID, Name: "production"}
	if err := model.Create(ctx, &environment); err != nil {
		return err
	}

	if err := model.Create(ctx, &models.Deployment{EnvironmentID: environment.ID, CommitHash: "896c425"}); err != nil {
		return err
	}

	if err := model.Create(ctx, &models.Photo{Title: "Sunset"}); err != nil {
		return err
	}

	invoice := models.Invoice{
		UserID: user.ID,
		Total:  120000,
		DueAt:  time.Date(2030, time.January, 1, 0, 0, 0, 0, time.UTC),
		DueOn:  date.Date{Year: 2026, Month: time.November, Day: 20},
	}
	if err := model.Create(ctx, &invoice); err != nil {
		return err
	}

	return model.Create(ctx, &models.Document{TeamID: team.ID, Title: "Laravel handbook"})
}

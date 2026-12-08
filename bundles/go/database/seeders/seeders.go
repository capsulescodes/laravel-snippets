package seeders

import (
	"context"
	"fmt"
	"strings"
	"time"

	laravel "go.laravel.com"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/model"
	"go.laravel.com/str"

	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", WithoutEvents: true, Run: database},
}

var users = [][2]string{
	{"Sally Reed", "sally@laravel.com"},
	{"Desmond Cole", "desmond@laravel.com"},
	{"Molly Hart", "molly@laravel.com"},
	{"Victoria Lane", "victoria@laravel.com"},
}

var posts = []string{
	"Go tips",
	"Routing basics",
	"Validation rules",
	"Queues in production",
	"Database migrations",
	"Model relationships",
	"Testing HTTP requests",
	"Caching strategies",
	"Scheduled tasks",
	"Sending mail",
	"File storage",
	"Rate limiting",
	"Broadcasting events",
	"Deploying to Forge",
}

func database(ctx context.Context) error {
	team := models.Team{Name: "Forge", Slug: "forge", RedisURL: "redis://127.0.0.1:6379/1", Seats: 5, ProjectLimit: 10}
	if err := model.Create(ctx, &team); err != nil {
		return err
	}

	password, err := hash.Make(ctx, "password")
	if err != nil {
		return err
	}

	user := models.User{TeamID: team.ID, Name: "Taylor Otwell", Email: "taylor@laravel.com", Password: password}
	if err := model.Create(ctx, &user); err != nil {
		return err
	}

	post := models.Post{UserID: user.ID, Title: "Hello World", Slug: "hello-world", Category: "tutorials", Body: new("The first post."), Summary: "A first look at Laravel for Go.", Published: true}
	if err := model.Create(ctx, &post); err != nil {
		return err
	}

	if err := model.Create(ctx, &models.Comment{PostID: post.ID, UserID: user.ID, Body: "The first comment."}); err != nil {
		return err
	}

	if err := model.Create(ctx, &models.Order{UserID: user.ID, Email: user.Email, Total: 2500}); err != nil {
		return err
	}

	vapor := models.Team{Name: "Vapor", Slug: "vapor", RedisURL: "redis://127.0.0.1:6379/2", Seats: 3, ProjectLimit: 5}
	if err := model.Create(ctx, &vapor); err != nil {
		return err
	}

	for index, entry := range users {
		rank := int64(index + 1)

		member := models.User{TeamID: team.ID, Name: entry[0], Email: entry[1], Password: password, Votes: rank * 60, Active: rank%2 == 1}
		if rank%2 == 0 {
			member.TeamID = vapor.ID
		}

		if err := model.Create(ctx, &member); err != nil {
			return err
		}

		if err := model.Create(ctx, &models.Comment{PostID: post.ID, UserID: member.ID, Body: fmt.Sprintf("A comment by %s.", member.Name), Approved: rank%2 == 0}); err != nil {
			return err
		}

		if err := model.Create(ctx, &models.Order{UserID: member.ID, Email: member.Email, Total: member.ID * 1500}); err != nil {
			return err
		}
	}

	for index, title := range posts {
		rank := int64(index + 1)

		category := "tutorials"
		if rank%2 == 0 {
			category = "news"
		}

		entry := models.Post{UserID: rank%5 + 1, Title: title, Slug: str.Slug(title), Category: category, Body: new(fmt.Sprintf("A post about %s.", strings.ToLower(title))), Votes: rank * 25, Published: rank%3 != 0, Featured: rank%5 == 0}
		if entry.Published {
			entry.PublishedAt = new(time.Now().AddDate(0, 0, -int(rank)))
		}

		if err := model.Create(ctx, &entry); err != nil {
			return err
		}

		if rank%2 != 0 {
			continue
		}

		if err := model.Create(ctx, &models.Comment{PostID: entry.ID, UserID: entry.UserID, Body: fmt.Sprintf("A comment about %s.", strings.ToLower(title)), Approved: rank%4 == 0}); err != nil {
			return err
		}
	}

	if _, err := db.Table("posts").WhereEq("published", true).Update(ctx, db.Values{"status": "published"}); err != nil {
		return err
	}

	if _, err := db.Table("users").WhereEq("id", user.ID).Update(ctx, db.Values{"role": "admin"}); err != nil {
		return err
	}

	if _, err := db.Table("users").WhereEq("team_id", vapor.ID).Update(ctx, db.Values{"role": "editor"}); err != nil {
		return err
	}

	if err := db.Table("accounts").Insert(ctx, db.Values{"balance": "100.00"}, db.Values{"balance": "50.00"}); err != nil {
		return err
	}

	if err := db.Table("refunds").Insert(ctx, db.Values{"order_id": 1, "amount": 500}); err != nil {
		return err
	}

	if err := db.Table("players").Insert(ctx, db.Values{"name": "Sally", "score": 1200, "season": 2025}, db.Values{"name": "Desmond", "score": 900, "season": 2026}, db.Values{"name": "Molly", "score": 400, "season": 2026}); err != nil {
		return err
	}

	if err := db.Table("logins").Insert(ctx, db.Values{"id": "019a2f6e-7c1b-7d3a-9b1e-2f4c6a8e0b01", "user_id": user.ID, "ip_address": "203.0.113.7", "created_at": time.Now()}); err != nil {
		return err
	}

	if err := db.Table("exports").Insert(ctx, db.Values{"created_at": time.Now(), "updated_at": time.Now()}); err != nil {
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

package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Post = factory.New(func(fake *factory.Faker) models.Post {
	return models.Post{Title: fake.Sentence()}
}).For("user", User)

func Published(fake *factory.Faker, post *models.Post) {
	post.PublishedAt = new(fake.Now())
}

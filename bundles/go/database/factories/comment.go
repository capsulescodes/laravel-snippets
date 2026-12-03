package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Comment = factory.New(func(fake *factory.Faker) models.Comment {
	return models.Comment{Body: fake.Sentence()}
}).For("post", Post).For("user", User)

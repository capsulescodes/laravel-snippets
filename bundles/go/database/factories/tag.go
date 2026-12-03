package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Tag = factory.New(func(fake *factory.Faker) models.Tag {
	return models.Tag{Slug: fake.Unique().Slug(), Name: fake.Word()}
})

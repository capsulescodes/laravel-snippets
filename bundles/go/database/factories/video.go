package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Video = factory.New(func(fake *factory.Faker) models.Video {
	return models.Video{Name: fake.Sentence()}
})

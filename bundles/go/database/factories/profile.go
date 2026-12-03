package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Profile = factory.New(func(fake *factory.Faker) models.Profile {
	return models.Profile{Bio: fake.Sentence()}
})

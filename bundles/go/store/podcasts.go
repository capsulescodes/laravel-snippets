package store

import (
	"context"

	"go.laravel.com/model"

	"app/models"
)

func ProcessPodcast(ctx context.Context, podcast models.Podcast) error {
	podcast.Transcribed = true

	return model.Save(ctx, &podcast)
}

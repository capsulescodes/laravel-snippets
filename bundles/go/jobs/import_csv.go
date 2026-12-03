package jobs

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/queue"
)

type ImportCsv struct {
	ImportID int64
	From     int64
	To       int64
}

func (j ImportCsv) Handle(ctx context.Context) error {
	exists, err := db.Table("imports").WhereEq("id", j.ImportID).Exists(ctx)
	if err != nil {
		return err
	}

	attempt := queue.AttemptOf(ctx)
	if exists || attempt.Batch() == "" {
		return nil
	}

	attempt.CancelBatch()

	return nil
}

package workflows

import (
	"context"
	"time"

	"go.laravel.com/mail"
	"go.laravel.com/model"
	"go.laravel.com/workflow"

	"app/mails"
	"app/models"
)

type OnboardUser struct {
	UserID int64 `json:"user_id"`
}

func (o OnboardUser) Handle(run *workflow.Run) error {
	if err := run.Do("send welcome email", o.sendWelcomeEmail); err != nil {
		return err
	}
	if err := run.Sleep(3 * 24 * time.Hour); err != nil {
		return err
	}
	projects, err := run.Step("count projects", o.countProjects)
	if err != nil || projects > 0 {
		return err
	}

	return run.Do("send tips", o.sendTips)
}

func (o OnboardUser) sendWelcomeEmail(ctx context.Context) error {
	user, err := model.Find[models.User](ctx, o.UserID)
	if err != nil {
		return err
	}

	return mail.To(user).Send(ctx, mails.Welcome{})
}

func (o OnboardUser) countProjects(ctx context.Context) (int, error) {
	return model.Query[models.Post]().WhereEq("user_id", o.UserID).Count(ctx)
}

func (o OnboardUser) sendTips(ctx context.Context) error {
	user, err := model.Find[models.User](ctx, o.UserID)
	if err != nil {
		return err
	}

	return mail.To(user).Send(ctx, mails.GettingStartedTips{})
}

package commands

import (
	"context"
	"flag"

	laravel "go.laravel.com"
	"go.laravel.com/console"
	"go.laravel.com/mail"
	"go.laravel.com/model"

	"app/mails"
	"app/models"
)

type SendEmails struct {
	force bool
}

func (*SendEmails) Name() string        { return "emails:send" }
func (*SendEmails) Description() string { return "Send the welcome email" }

func (s *SendEmails) Flags(flags *flag.FlagSet) {
	flags.BoolVar(&s.force, "force", false, "Send the email to verified users again")
}

func (*SendEmails) Arguments() []laravel.Argument {
	return []laravel.Argument{
		{Name: "NAME", Description: "The first names of the users to email", Many: true},
	}
}

func (s *SendEmails) Run(ctx context.Context, c *console.Console) error {
	users := model.Query[models.User]()
	for _, name := range c.Args {
		users = users.OrWhere("name", "like", name+"%")
	}
	if !s.force {
		users = users.WhereNull("email_verified_at")
	}

	recipients, err := users.Get(ctx)
	if err != nil {
		return err
	}

	for _, user := range recipients {
		if err := mail.To(user).Send(ctx, mails.Welcome{}); err != nil {
			return err
		}
	}

	c.Successf("Sent %d emails.", len(recipients))

	return nil
}

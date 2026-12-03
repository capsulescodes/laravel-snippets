package mails

import (
	"go.laravel.com/mail"

	"app/models"
)

type ProfileUpdated struct {
	User models.User
}

func (m ProfileUpdated) Build() mail.Message {
	return mail.Message{
		Subject: "Your profile was updated",
		Text:    "The profile of " + m.User.Name + " was updated.",
	}
}

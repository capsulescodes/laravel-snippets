package mails

import (
	"fmt"

	"go.laravel.com/mail"
)

type ResetPassword struct {
	Name string
	Link string
}

func (m ResetPassword) Build() mail.Message {
	return mail.Message{
		Subject: "Reset your password",
		Text:    fmt.Sprintf("Hello %s, reset your password at %s.", m.Name, m.Link),
	}
}

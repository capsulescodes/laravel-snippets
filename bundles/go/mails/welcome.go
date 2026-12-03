package mails

import "go.laravel.com/mail"

type Welcome struct{}

func (m Welcome) Build() mail.Message {
	return mail.Message{
		Subject: "Welcome",
		Text:    "Thank you for signing up.",
	}
}

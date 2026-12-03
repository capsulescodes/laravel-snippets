package mails

import "go.laravel.com/mail"

type GettingStartedTips struct{}

func (m GettingStartedTips) Build() mail.Message {
	return mail.Message{
		Subject: "Getting started",
		Text:    "Create your first post to get started.",
	}
}

package mails

import (
	"fmt"

	"go.laravel.com/mail"

	"app/models"
)

type OrderConfirmed struct {
	Order models.Order
}

func (m OrderConfirmed) Build() mail.Message {
	return mail.Message{
		Subject: fmt.Sprintf("Order #%d confirmed", m.Order.ID),
		Text:    fmt.Sprintf("Order #%d is confirmed.", m.Order.ID),
	}
}

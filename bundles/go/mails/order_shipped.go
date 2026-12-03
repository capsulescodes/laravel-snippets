package mails

import (
	"fmt"

	"go.laravel.com/mail"

	"app/models"
)

type OrderShipped struct {
	Order models.Order
}

func (m OrderShipped) Build() mail.Message {
	return mail.Message{
		Subject: fmt.Sprintf("Order #%d shipped", m.Order.ID),
		Text:    fmt.Sprintf("Order #%d is on its way.", m.Order.ID),
	}
}

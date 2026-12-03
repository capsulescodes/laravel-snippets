package mails

import (
	"fmt"

	"go.laravel.com/mail"
)

type OrderReceipt struct {
	OrderID int64
}

func (m OrderReceipt) Build() mail.Message {
	return mail.Message{
		Subject: fmt.Sprintf("Receipt for order #%d", m.OrderID),
		Text:    fmt.Sprintf("Thank you for order #%d.", m.OrderID),
	}
}

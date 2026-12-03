package mails

import (
	"fmt"

	"go.laravel.com/mail"
)

type InvoicePaidEmail struct {
	Name      string
	InvoiceID int64
}

func (m InvoicePaidEmail) Build() mail.Message {
	return mail.Message{
		Subject: fmt.Sprintf("Invoice #%d is paid", m.InvoiceID),
		Text:    fmt.Sprintf("Thanks %s, invoice #%d is paid.", m.Name, m.InvoiceID),
	}
}

package billing

import (
	"context"
	"errors"
	"net/url"
	"strconv"

	"go.laravel.com/httpclient"
)

type Client struct {
	BaseURL  string
	key      string
	currency string
}

func NewClient(key, currency string) *Client {
	return &Client{BaseURL: "https://api.stripe.com", key: key, currency: currency}
}

func (c *Client) Charge(ctx context.Context, cents int64) error {
	if c.key == "" {
		return errors.New("billing: STRIPE_KEY is not set")
	}

	_, err := httpclient.Token(c.key).
		Form(url.Values{
			"amount":   {strconv.FormatInt(cents, 10)},
			"currency": {c.currency},
		}).
		EnsureSuccessful().
		Post(ctx, c.BaseURL+"/v1/payment_intents")

	return err
}

func (c *Client) SyncDueInvoices(ctx context.Context) error {
	if c.key == "" {
		return errors.New("billing: STRIPE_KEY is not set")
	}

	_, err := httpclient.Token(c.key).
		EnsureSuccessful().
		Get(ctx, c.BaseURL+"/v1/invoices?status=open")

	return err
}

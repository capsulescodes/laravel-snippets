package services

import "time"

type Stripe struct {
	Key     string
	Timeout time.Duration
}

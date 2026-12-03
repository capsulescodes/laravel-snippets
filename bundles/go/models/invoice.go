package models

import (
	"time"

	"go.laravel.com/date"
)

type Invoice struct {
	ID         int64      `json:"id"`
	UserID     int64      `json:"user_id"`
	Total      int64      `json:"total" db:",default"`
	DueAt      time.Time  `json:"due_at"`
	DueOn      date.Date  `json:"due_on"`
	PaidOn     *date.Date `json:"paid_on"`
	RefundedAt *time.Time `json:"refunded_at"`
	CreatedAt  time.Time  `json:"created_at"`
	UpdatedAt  time.Time  `json:"updated_at"`
}

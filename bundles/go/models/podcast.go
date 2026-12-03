package models

import "time"

type Podcast struct {
	ID          int64     `json:"id"`
	Title       string    `json:"title"`
	Transcribed bool      `json:"transcribed"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

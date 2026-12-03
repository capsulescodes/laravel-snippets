package models

import "time"

type Deployment struct {
	ID            int64     `json:"id"`
	EnvironmentID int64     `json:"environment_id"`
	CommitHash    string    `json:"commit_hash"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

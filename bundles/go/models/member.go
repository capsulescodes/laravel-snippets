package models

type Member struct {
	ID     int64  `json:"id"`
	TeamID int64  `json:"team_id"`
	Email  string `json:"email"`
}

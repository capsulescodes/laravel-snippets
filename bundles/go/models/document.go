package models

type Document struct {
	ID     int64  `json:"id"`
	TeamID int64  `json:"team_id" search:"filterable"`
	Title  string `json:"title" search:"text"`
}

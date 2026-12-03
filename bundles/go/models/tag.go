package models

type Tag struct {
	ID   int64  `json:"id"`
	Slug string `json:"slug" db:",default"`
	Name string `json:"name"`
}

package models

type Category struct {
	ID     int64  `json:"id"`
	Name   string `json:"name"`
	Slug   string `json:"slug"`
	Locked bool   `json:"locked" db:",default"`
}

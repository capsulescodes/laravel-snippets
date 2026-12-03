package models

import "go.laravel.com/date"

type Booking struct {
	ID       int64     `json:"id"`
	RoomID   int64     `json:"room_id"`
	StartsOn date.Date `json:"starts_on"`
	EndsOn   date.Date `json:"ends_on"`
}

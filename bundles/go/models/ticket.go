package models

const StatusResolved = "resolved"

type Ticket struct {
	ID     int64  `json:"id"`
	Status string `json:"status"`
}

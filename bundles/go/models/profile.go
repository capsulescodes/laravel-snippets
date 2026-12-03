package models

type Profile struct {
	ID     int64  `json:"id"`
	UserID int64  `json:"user_id"`
	Bio    string `json:"bio"`
}

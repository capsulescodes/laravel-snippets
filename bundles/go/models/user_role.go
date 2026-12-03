package models

type UserRole struct {
	Role
	Join Membership `json:"join" model:"join"`
}

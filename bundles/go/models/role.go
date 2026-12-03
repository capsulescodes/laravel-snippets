package models

import "go.laravel.com/model"

type Role struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}

func (Role) Administered(q *model.Builder[Role]) *model.Builder[Role] {
	return q.WhereEq("role_user.level", "admin")
}

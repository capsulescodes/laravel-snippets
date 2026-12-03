package models

type Commentable interface{ commentable() }

type Comment struct {
	ID              int64   `json:"id"`
	PostID          int64   `json:"post_id"`
	UserID          int64   `json:"user_id"`
	Body            string  `json:"body"`
	Approved        bool    `json:"approved" db:",default"`
	CommentableType *string `json:"commentable_type"`
	CommentableID   *int64  `json:"commentable_id"`

	Post        *Post       `json:"post,omitzero" model:"belongs_to"`
	User        *User       `json:"user,omitzero" model:"belongs_to"`
	Commentable Commentable `json:"commentable,omitzero" model:"morph_to"`
}

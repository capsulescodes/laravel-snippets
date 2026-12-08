package models

import (
	"time"

	"go.laravel.com/model"
)

type Post struct {
	ID          int64      `json:"id"`
	UserID      int64      `json:"user_id" search:"filterable"`
	Title       string     `json:"title" search:"text,weight=3"`
	Slug        string     `json:"slug" db:",default"`
	Body        *string    `json:"body" search:"text"`
	Summary     string     `json:"summary" search:"text"`
	ImageURL    string     `json:"image_url"`
	ImageAlt    string     `json:"image_alt"`
	Category    string     `json:"category" db:",default" search:"filterable"`
	Votes       int64      `json:"votes" db:",default"`
	Published   bool       `json:"published" db:",default" search:"filterable"`
	Featured    bool       `json:"featured" db:",default"`
	PublishedAt *time.Time `json:"published_at"`
	CreatedAt   time.Time  `json:"created_at" search:"filterable,sortable"`
	UpdatedAt   time.Time  `json:"updated_at"`

	User          *User     `json:"user,omitzero" model:"belongs_to"`
	Comments      []Comment `json:"comments,omitzero" model:"has_many"`
	CommentsCount *int      `json:"comments_count,omitzero" model:"count"`
	Tags          []Tag     `json:"tags,omitzero" model:"belongs_to_many"`
	Image         *Image    `json:"image,omitzero" model:"morph_one,name=imageable"`
}

func (Post) OnlyPublished(q *model.Builder[Post]) *model.Builder[Post] {
	return q.WhereNotNull("published_at")
}

func (*Post) commentable() {}

func (*Post) imageable() {}

func Popular(q *model.Builder[Post]) *model.Builder[Post] {
	return q.WhereGt("votes", 100)
}

func Published(q *model.Builder[Post]) *model.Builder[Post] {
	return q.WhereNotNull("published_at")
}

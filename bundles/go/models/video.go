package models

type Video struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`

	Comments []Comment `json:"comments,omitzero" model:"morph_many,name=commentable"`
	Tags     []Tag     `json:"tags,omitzero" model:"morph_to_many,name=taggable"`
}

func (*Video) commentable() {}

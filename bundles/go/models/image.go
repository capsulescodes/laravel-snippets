package models

type Imageable interface{ imageable() }

type Image struct {
	ID            int64  `json:"id"`
	URL           string `json:"url"`
	ImageableType string `json:"imageable_type"`
	ImageableID   int64  `json:"imageable_id"`

	Imageable Imageable `json:"imageable,omitzero" model:"morph_to"`
}

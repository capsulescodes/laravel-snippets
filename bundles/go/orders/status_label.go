package orders

import "go.laravel.com/str"

func StatusLabel(status string) string {
	return str.Headline(status)
}

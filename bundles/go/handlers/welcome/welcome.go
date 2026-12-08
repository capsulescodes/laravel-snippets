package welcome

import (
	"fmt"
	"strings"

	"go.laravel.com/web"
)

func Show(r *web.Request) *web.Response {
	greeting := "Welcome"
	if strings.HasPrefix(r.Header.Get("Accept-Language"), "fr") {
		greeting = "Bienvenue"
	}

	theme := r.CookieValue("theme")
	if theme == "" {
		theme = "light"
	}

	return web.HTML(fmt.Sprintf(`<body class="%s"><h1>%s</h1><p>Laravel</p></body>`, theme, greeting))
}

package inspire

import (
	"context"
	"math/rand/v2"
	"slices"
	"strings"

	laravel "go.laravel.com"
)

var builtIn = []string{
	"Simplicity is the ultimate sophistication. - Leonardo da Vinci",
	"Well begun is half done. - Aristotle",
}

type Quotes struct {
	configure []func(cfg *Config)
	all       []string
}

func New(configure ...func(cfg *Config)) *Quotes {
	return &Quotes{configure: configure}
}

func (q *Quotes) Register(app *laravel.Registrar) error {
	cfg := Config{
		Quotes: strings.FieldsFunc(app.Env().String("INSPIRE_QUOTES", ""), func(c rune) bool {
			return c == '|'
		}),
	}
	for _, change := range q.configure {
		change(&cfg)
	}
	q.all = slices.Concat(builtIn, cfg.Quotes)

	app.Services(q)

	return nil
}

func (q *Quotes) Random() string {
	return q.all[rand.IntN(len(q.all))]
}

func From(ctx context.Context) *Quotes {
	return laravel.ServicesOf[*Quotes](ctx)
}

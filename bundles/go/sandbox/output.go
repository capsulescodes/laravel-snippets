package sandbox

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"reflect"
	"strings"

	"go.laravel.com/web"
)

type Output struct {
	ctx     context.Context
	respond func(response *web.Response)
	text    strings.Builder
}

type query interface {
	ToSQL(ctx context.Context) (string, []any, error)
}

func (o *Output) Dump(values ...any) *Output {
	for _, value := range values {
		if value == nil {
			continue
		}

		if response, ok := value.(*web.Response); ok && len(response.Body) == 0 && response.Status == http.StatusOK {
			o.respond(response)

			continue
		}

		o.text.WriteString(o.format(value) + "\n")
	}

	return o
}

func (o *Output) String() string {
	return o.text.String()
}

func (o *Output) format(value any) string {
	switch value := value.(type) {
	case error:
		return value.Error()
	case fmt.Stringer:
		return value.String()
	case *web.Response:
		if location := value.Header.Get("Location"); location != "" {
			return fmt.Sprintf("%d %s\nLocation: %s", value.Status, http.StatusText(value.Status), location)
		}

		return string(value.Body)
	case query:
		sql, bindings, err := value.ToSQL(o.ctx)
		if err != nil {
			return err.Error()
		}

		return strings.TrimSpace(fmt.Sprintln(append([]any{sql}, bindings...)...))
	}

	switch reflect.Indirect(reflect.ValueOf(value)).Kind() {
	case reflect.Struct, reflect.Map, reflect.Slice, reflect.Array:
		if encoded, err := json.MarshalIndent(value, "", "    "); err == nil {
			return string(encoded)
		}

		return fmt.Sprintf("%+v", value)
	}

	return fmt.Sprintf("%#v", value)
}

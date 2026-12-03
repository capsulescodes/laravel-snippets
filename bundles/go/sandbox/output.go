package sandbox

import (
	"context"
	"encoding/json"
	"fmt"
	"reflect"
	"strings"

	"go.laravel.com/web"
)

type Output struct {
	ctx  context.Context
	text strings.Builder
}

type query interface {
	ToSQL(ctx context.Context) (string, []any, error)
}

func (o *Output) Dump(values ...any) *Output {
	for _, value := range values {
		if value == nil {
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

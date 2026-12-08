package sandbox

import (
	"encoding/hex"
	"encoding/json"
)

var (
	values     []json.RawMessage
	isEditable bool
	isInvalid  bool
)

func Values(encoded string) {
	decoded, _ := hex.DecodeString(encoded)

	values = nil
	json.Unmarshal(decoded, &values)

	isEditable = false
	isInvalid = false
}

func Editable() {
	isEditable = true
}

func Refusal() string {
	if len(values) == 0 {
		return ""
	}

	if !isEditable {
		return "The values of this block are fixed."
	}

	if isInvalid {
		return "A value of this block has the wrong type."
	}

	return ""
}

func Value[T any](index int, fallback T) T {
	if index >= len(values) {
		return fallback
	}

	var value T
	if err := json.Unmarshal(values[index], &value); err != nil {
		isInvalid = true

		return fallback
	}

	return value
}

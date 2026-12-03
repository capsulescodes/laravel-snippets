package billing

import "errors"

var ErrBelowMinimum = errors.New("The amount is below the minimum.")

type DeclinedError struct {
	Reason string
}

func (e *DeclinedError) Error() string {
	return "The card was declined: " + e.Reason
}

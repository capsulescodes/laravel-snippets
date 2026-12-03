package stripe

import (
	"bytes"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"io"
	"net/http"
	"os"

	"go.laravel.com/web"
)

type VerifySignature struct{}

func (VerifySignature) Handle(r *web.Request, next web.Next) *web.Response {
	body, err := io.ReadAll(r.Body)
	if err != nil {
		return web.Fail(err)
	}

	r.Body = io.NopCloser(bytes.NewReader(body))

	mac := hmac.New(sha256.New, []byte(os.Getenv("STRIPE_WEBHOOK_SECRET")))
	mac.Write(body)

	if !hmac.Equal([]byte(hex.EncodeToString(mac.Sum(nil))), []byte(r.Header.Get("Stripe-Signature"))) {
		return web.Abort(http.StatusBadRequest)
	}

	return next(r)
}

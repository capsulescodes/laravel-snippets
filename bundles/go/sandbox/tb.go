package sandbox

import (
	"context"
	"fmt"
	"io"
	"os"
	"strings"
	"testing"
)

type TB struct {
	testing.TB
	ctx      context.Context
	cancel   context.CancelFunc
	cleanups []func()
	logs     strings.Builder
	errors   strings.Builder
}

func NewTB() *TB {
	ctx, cancel := context.WithCancel(context.Background())

	return &TB{ctx: ctx, cancel: cancel}
}

func (t *TB) Close() {
	t.cancel()

	for i := len(t.cleanups) - 1; i >= 0; i-- {
		t.cleanups[i]()
	}
}

func (t *TB) Errors() string {
	return t.errors.String()
}

func (t *TB) Helper() {}

func (t *TB) Name() string {
	return "Snippet"
}

func (t *TB) Context() context.Context {
	return t.ctx
}

func (t *TB) Output() io.Writer {
	return &t.logs
}

func (t *TB) Cleanup(cleanup func()) {
	t.cleanups = append(t.cleanups, cleanup)
}

func (t *TB) Setenv(key, value string) {
	previous, existed := os.LookupEnv(key)
	os.Setenv(key, value)

	t.Cleanup(func() {
		if existed {
			os.Setenv(key, previous)

			return
		}

		os.Unsetenv(key)
	})
}

func (t *TB) TempDir() string {
	dir, err := os.MkdirTemp("", "snippet")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.RemoveAll(dir) })

	return dir
}

func (t *TB) Failed() bool {
	return t.errors.Len() > 0
}

func (t *TB) Log(args ...any) {
	fmt.Fprintln(&t.logs, args...)
}

func (t *TB) Logf(format string, args ...any) {
	fmt.Fprintf(&t.logs, format+"\n", args...)
}

func (t *TB) Error(args ...any) {
	fmt.Fprintln(&t.errors, args...)
}

func (t *TB) Errorf(format string, args ...any) {
	fmt.Fprintf(&t.errors, format+"\n", args...)
}

func (t *TB) FailNow() {
	panic(t.Errors())
}

func (t *TB) Fatal(args ...any) {
	t.Error(args...)
	t.FailNow()
}

func (t *TB) Fatalf(format string, args ...any) {
	t.Errorf(format, args...)
	t.FailNow()
}

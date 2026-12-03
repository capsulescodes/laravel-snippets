package drivers

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"net/url"
	"path/filepath"
	"strings"

	"github.com/ncruces/go-sqlite3"
	sqlite "github.com/ncruces/go-sqlite3/driver"

	"go.laravel.com/db"
)

var SQLite db.Driver = sqliteDriver{}

type sqliteDriver struct{}

type sqliteConnector struct {
	driver.Connector
}

func (sqliteDriver) Schemes() []string {
	return []string{"sqlite"}
}

func (sqliteDriver) Open(cfg db.Config) (*sql.DB, db.Dialect, error) {
	rest := strings.TrimPrefix(cfg.URL[len("sqlite:"):], "//")
	path, query, _ := strings.Cut(rest, "?")

	params, err := url.ParseQuery(query)
	if err != nil {
		return nil, 0, err
	}
	params.Add("_pragma", "busy_timeout(5000)")
	params.Add("_pragma", "foreign_keys(1)")
	params.Set("_timefmt", "sqlite")
	params.Set("_txlock", "immediate")

	memory := path == ":memory:"
	if !memory {
		params.Add("_pragma", "journal_mode(wal)")
	}
	if !memory && !filepath.IsAbs(path) && cfg.BasePath != "" {
		path = filepath.Join(cfg.BasePath, path)
	}

	connector, err := (&sqlite.SQLite{}).OpenConnector("file:" + path + "?" + params.Encode())
	if err != nil {
		return nil, 0, err
	}
	pool := sql.OpenDB(cfg.WrapConnector(sqliteConnector{connector}))
	cfg.Apply(pool)
	if memory {
		pool.SetMaxOpenConns(1)
		pool.SetMaxIdleConns(1)
		pool.SetConnMaxIdleTime(0)
	}

	return pool, db.SQLite, nil
}

func (sqliteDriver) Code(error) string {
	return ""
}

func (sqliteDriver) Failure(err error) db.Failure {
	var sqliteErr *sqlite3.Error
	if !errors.As(err, &sqliteErr) {
		return db.OtherFailure
	}

	switch sqliteErr.ExtendedCode() {
	case sqlite3.CONSTRAINT_UNIQUE, sqlite3.CONSTRAINT_PRIMARYKEY:
		return db.UniqueViolation
	case sqlite3.CONSTRAINT_FOREIGNKEY:
		return db.ForeignKeyViolation
	case sqlite3.CONSTRAINT_CHECK:
		return db.CheckViolation
	case sqlite3.BUSY_SNAPSHOT:
		return db.LockTimeout
	}

	switch sqliteErr.Code() {
	case sqlite3.BUSY, sqlite3.LOCKED:
		return db.LockTimeout
	case sqlite3.CANTOPEN:
		return db.ConnectionFailure
	}

	return db.OtherFailure
}

func (c sqliteConnector) Connect(ctx context.Context) (driver.Conn, error) {
	conn, err := c.Connector.Connect(ctx)
	if err != nil {
		return nil, err
	}

	for _, option := range []sqlite3.DBConfig{sqlite3.DBCONFIG_DQS_DML, sqlite3.DBCONFIG_DQS_DDL} {
		if _, err := conn.(sqlite.Conn).Raw().Config(option, false); err != nil {
			return nil, errors.Join(err, conn.Close())
		}
	}

	return conn, nil
}

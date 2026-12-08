package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/auth/social"
	"go.laravel.com/crypt"
	"go.laravel.com/db"
	"go.laravel.com/feature"
	"go.laravel.com/mail"
)

type User struct {
	ID              int64                    `json:"id"`
	Name            string                   `json:"name"`
	Email           string                   `json:"email"`
	EmailVerifiedAt *time.Time               `json:"email_verified_at"`
	Password        string                   `json:"-"`
	RememberToken   *string                  `json:"-"`
	Phone           string                   `json:"phone" db:",default"`
	TeamID          int64                    `json:"team_id" db:",default"`
	Votes           int64                    `json:"votes" db:",default"`
	Active          bool                     `json:"active" db:",default"`
	Banned          bool                     `json:"banned" db:",default"`
	Preferences     db.JSON[map[string]any]  `json:"preferences" db:",default"`
	IsAdmin         bool                     `json:"is_admin" db:",default"`
	IsStaff         bool                     `json:"is_staff" db:",default"`
	IsPremium       bool                     `json:"is_premium" db:",default"`
	SMSAlerts       bool                     `json:"sms_alerts" db:"sms_alerts,default"`
	SuspendedAt     *time.Time               `json:"suspended_at"`
	Provider        *social.Provider         `json:"provider"`
	ProviderID      *string                  `json:"-"`
	GitHubToken     *crypt.Encrypted[string] `json:"-" db:"github_token"`
	CreatedAt       time.Time                `json:"created_at"`
	UpdatedAt       time.Time                `json:"updated_at"`

	Posts          []Post     `json:"posts,omitzero" model:"has_many"`
	PublishedPosts []Post     `json:"published_posts,omitzero" model:"has_many,scope=OnlyPublished"`
	PostsVotes     *int64     `json:"posts_votes,omitzero" model:"sum=posts.votes"`
	LastPublished  *time.Time `json:"last_published,omitzero" model:"max=posts.published_at"`
	HasPosts       *bool      `json:"has_posts,omitzero" model:"exists=posts"`
	Profile        *Profile   `json:"profile,omitzero" model:"has_one"`
	Roles          []UserRole `json:"roles,omitzero" model:"belongs_to_many"`
	AdminRoles     []Role     `json:"admin_roles,omitzero" model:"belongs_to_many,table=role_user,scope=Administered"`
}

func (*User) imageable() {}

func (u User) MailAddress() mail.Address {
	return mail.Address{Name: u.Name, Email: u.Email}
}

func (u *User) FeatureScope() string {
	return feature.KeyOf("User", u.ID)
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}

func (u User) SMSNumber() string {
	return u.Phone
}

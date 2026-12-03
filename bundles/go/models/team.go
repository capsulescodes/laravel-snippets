package models

import (
	"go.laravel.com/crypt"
	"go.laravel.com/feature"
	"go.laravel.com/slack"
)

type Team struct {
	ID                   int64                    `json:"id"`
	Name                 string                   `json:"name"`
	Slug                 string                   `json:"slug" db:",default"`
	RedisURL             string                   `json:"redis_url" db:",default"`
	Seats                int64                    `json:"seats" db:",default"`
	ProjectsCount        int64                    `json:"projects_count" db:",default"`
	ProjectLimit         int64                    `json:"project_limit" db:",default"`
	APIRequestsPerMinute int                      `json:"api_requests_per_minute" db:",default"`
	SlackChannelID       string                   `json:"slack_channel_id" db:",default"`
	SlackBotToken        *crypt.Encrypted[string] `json:"-"`
}

func (t *Team) FeatureScope() string {
	return feature.KeyOf("Team", t.ID)
}

func (t Team) SlackRoute() slack.Route {
	if t.SlackBotToken == nil || t.SlackChannelID == "" {
		return slack.Route{}
	}

	return slack.Route{Channel: t.SlackChannelID, Token: t.SlackBotToken.Value}
}

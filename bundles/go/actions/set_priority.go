package actions

import (
	"context"

	"go.laravel.com/slack"
)

type SetPriority struct {
	IncidentID int64  `json:"incident_id"`
	Level      string `json:"level"`
}

func (a SetPriority) Handle(ctx context.Context, interaction *slack.Interaction) error {
	text := slack.Markdownf("Incident #%d has the priority %s", a.IncidentID, a.Level)

	return interaction.Update(ctx, slack.Message{Text: text})
}

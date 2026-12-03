package actions

import (
	"context"

	"go.laravel.com/slack"
)

type AssignIncident struct {
	IncidentID int64 `json:"incident_id"`
}

func (a AssignIncident) Handle(ctx context.Context, interaction *slack.Interaction) error {
	text := slack.Markdownf("Incident #%d is assigned to %s", a.IncidentID, slack.Mention(interaction.SelectedUser))

	return interaction.Update(ctx, slack.Message{Text: text})
}

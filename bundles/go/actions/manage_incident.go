package actions

import (
	"context"

	"go.laravel.com/slack"
)

type ManageIncident struct {
	IncidentID int64  `json:"incident_id"`
	Status     string `json:"status"`
}

func (a ManageIncident) Handle(ctx context.Context, interaction *slack.Interaction) error {
	text := slack.Markdownf("Incident #%d is %s", a.IncidentID, a.Status)

	return interaction.Update(ctx, slack.Message{Text: text})
}

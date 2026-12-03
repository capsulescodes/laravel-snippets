package actions

import (
	"context"

	"go.laravel.com/slack"
)

type ForwardIncident struct {
	IncidentID int64 `json:"incident_id"`
}

func (a ForwardIncident) Handle(ctx context.Context, interaction *slack.Interaction) error {
	text := slack.Markdownf("Incident #%d is forwarded to <#%s>", a.IncidentID, interaction.SelectedConversation)

	return interaction.Update(ctx, slack.Message{Text: text})
}

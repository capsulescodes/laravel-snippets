package actions

import "go.laravel.com/slack"

var All = []slack.Action{
	Refund{},
	SetPriority{},
	ManageIncident{},
	AssignIncident{},
	ForwardIncident{},
}

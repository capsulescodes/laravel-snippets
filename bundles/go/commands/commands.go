package commands

import laravel "go.laravel.com"

var All = []laravel.Command{
	&PrunePosts{},
	&PublishPosts{},
	&CreateUser{},
	&SendEmails{},
	&RunBackup{},
	&GenerateReport{},
	&SendReports{},
	&ReconcileAccounts{},
	&SendStatements{},
	&SyncOrders{},
}

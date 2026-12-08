package migrations

import (
	"go.laravel.com/cache"
	"go.laravel.com/db"
	"go.laravel.com/queue"
	"go.laravel.com/session"
)

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_posts_table", Run: createPostsTable},
	{Name: "0001_01_01_000002_create_comments_table", Run: createCommentsTable},
	{Name: "0001_01_01_000003_create_orders_table", Run: createOrdersTable},
	{Name: "0001_01_01_000004_create_podcasts_table", Run: createPodcastsTable},
	{Name: "0001_01_01_000005_create_teams_table", Run: createTeamsTable},
	{Name: "0001_01_01_000006_create_tags_table", Run: createTagsTable},
	{Name: "0001_01_01_000007_create_products_table", Run: createProductsTable},
	{Name: "0001_01_01_000008_create_roles_table", Run: createRolesTable},
	{Name: "0001_01_01_000009_create_role_user_table", Run: createRoleUserTable},
	{Name: "0001_01_01_000010_create_post_tag_table", Run: createPostTagTable},
	{Name: "0001_01_01_000011_create_videos_table", Run: createVideosTable},
	{Name: "0001_01_01_000012_create_taggables_table", Run: createTaggablesTable},
	{Name: "0001_01_01_000013_create_images_table", Run: createImagesTable},
	{Name: "0001_01_01_000014_create_profiles_table", Run: createProfilesTable},
	{Name: "0001_01_01_000015_create_subscribers_table", Run: createSubscribersTable},
	{Name: "0001_01_01_000016_create_projects_table", Run: createProjectsTable},
	{Name: "0001_01_01_000017_create_environments_table", Run: createEnvironmentsTable},
	{Name: "0001_01_01_000018_create_deployments_table", Run: createDeploymentsTable},
	{Name: "0001_01_01_000019_create_photos_table", Run: createPhotosTable},
	{Name: "0001_01_01_000020_create_invoices_table", Run: createInvoicesTable},
	{Name: "0001_01_01_000021_create_tickets_table", Run: createTicketsTable},
	{Name: "0001_01_01_000022_create_categories_table", Run: createCategoriesTable},
	{Name: "0001_01_01_000023_create_rooms_table", Run: createRoomsTable},
	{Name: "0001_01_01_000024_create_bookings_table", Run: createBookingsTable},
	{Name: "0001_01_01_000025_create_members_table", Run: createMembersTable},
	{Name: "0001_01_01_000026_create_subscriptions_table", Run: createSubscriptionsTable},
	{Name: "0001_01_01_000027_create_gift_cards_table", Run: createGiftCardsTable},
	{Name: "0001_01_01_000028_create_payments_table", Run: createPaymentsTable},
	{Name: "0001_01_01_000029_create_reservations_table", Run: createReservationsTable},
	{Name: "0001_01_01_000030_create_imports_table", Run: createImportsTable},
	{Name: "0001_01_01_000031_create_recent_users_table", Run: createRecentUsersTable},
	{Name: "0001_01_01_000032_create_activities_table", Run: createActivitiesTable},
	{Name: "0001_01_01_000033_create_documents_table", Run: createDocumentsTable},
	{Name: "0001_01_01_000034_create_accounts_table", Run: createAccountsTable},
	{Name: "0001_01_01_000035_create_notes_table", Run: createNotesTable},
	{Name: "0001_01_01_000036_create_logins_table", Run: createLoginsTable},
	{Name: "0001_01_01_000037_create_refunds_table", Run: createRefundsTable},
	{Name: "0001_01_01_000038_create_players_table", Run: createPlayersTable},
	{Name: "0001_01_01_000039_create_archived_users_table", Run: createArchivedUsersTable},
	{Name: "0001_01_01_000040_create_page_views_table", Run: createPageViewsTable},
	{Name: "0001_01_01_000041_create_exports_table", Run: createExportsTable},
	{Name: "0001_01_01_000042_create_cache_table", Run: cache.CreateTables},
	{Name: "0001_01_01_000043_create_jobs_table", Run: queue.CreateTables},
	{Name: "0001_01_01_000044_create_sessions_table", Run: session.CreateTable},
}

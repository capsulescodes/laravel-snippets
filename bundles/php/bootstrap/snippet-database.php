<?php

declare( strict_types = 1 );

use Illuminate\Contracts\Console\Kernel;


require dirname( __DIR__ ) . '/vendor/autoload.php';

$__templatePath = dirname( __DIR__ ) . '/database/template.sqlite';
@unlink( $__templatePath );
touch( $__templatePath );

$_ENV[ 'DB_DATABASE' ] = $__templatePath;
putenv( "DB_DATABASE={$__templatePath}" );

$app = require __DIR__ . '/app.php';
$app->make( Kernel::class )->bootstrap();

// Common tables. The `queries` page (~100 snippets) and many
// eloquent/auth/billing snippets reach for `users`, `posts`, etc. and
// fail with "no such table" without them. Schema below is intentionally
// permissive — guarded = [] models accept arbitrary columns, so
// attributes set on those models always persist regardless of the
// columns defined here.
\Illuminate\Support\Facades\Schema::create( 'users', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->id();
	$t->string( 'name' )->nullable();
	$t->string( 'email' )->nullable();
	$t->string( 'password' )->nullable();
	$t->string( 'remember_token', 100 )->nullable();
	$t->boolean( 'is_admin' )->default( false );
	$t->boolean( 'active' )->default( true );
	$t->boolean( 'vip' )->default( false );
	$t->integer( 'votes' )->default( 0 );
	// Tier C (B) — columns docs snippets reference on the users table (which
	// also backs $post/$user in context). `balance` (queries incrementEach),
	// `reads` ($post->increment), `first_name`/`last_name`/`title`
	// (User::create dirty-tracking docs), `options` (Attribute-cast / JSON
	// update docs). All nullable / default so the seed insert and existing
	// snippets are unaffected.
	$t->integer( 'balance' )->default( 0 );
	$t->integer( 'reads' )->default( 0 );
	$t->string( 'first_name' )->nullable();
	$t->string( 'last_name' )->nullable();
	$t->string( 'title' )->nullable();
	$t->text( 'options' )->nullable();
	// Tier D — more users columns from post-Tier-C stderr: admin ('Y'/'N'
	// string in factory seq), marketable (updateOrInsert), status (groupBy).
	$t->string( 'admin' )->nullable();
	$t->boolean( 'marketable' )->default( false );
	$t->string( 'status' )->nullable();
	$t->unsignedBigInteger( 'user_id' )->nullable();
	$t->unsignedBigInteger( 'account_id' )->nullable();
	$t->timestamp( 'email_verified_at' )->nullable();
	// Cashier columns — added by 2019_05_03_000001_create_customer_columns.
	// Without them, Billable methods on User that probe customer state
	// throw "no such column: stripe_id" instead of resolving to null.
	$t->string( 'stripe_id' )->nullable();
	$t->string( 'pm_type' )->nullable();
	$t->string( 'pm_last_four', 4 )->nullable();
	$t->timestamp( 'trial_ends_at' )->nullable();
	$t->softDeletes();
	$t->timestamps();
} );
// Cashier subscription tables — minimal shape mirroring
// laravel/cashier's 2019_05_03_000002 / 000003 migrations plus the
// 2025_06_06 meter_id / meter_event_name columns. Permissive nullability
// across the board so docs snippets that call $user->subscription(...)
// don't fatal on "no such table" or "constraint violation". Real values
// are never produced — Stripe is unreachable from the worker — but
// method dispatch resolves and returns null instead of throwing.
\Illuminate\Support\Facades\Schema::create( 'subscriptions', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->id();
	$t->unsignedBigInteger( 'user_id' )->nullable();
	$t->string( 'type' )->nullable();
	$t->string( 'stripe_id' )->nullable();
	$t->string( 'stripe_status' )->nullable();
	$t->string( 'stripe_price' )->nullable();
	$t->integer( 'quantity' )->nullable();
	$t->timestamp( 'trial_ends_at' )->nullable();
	$t->timestamp( 'ends_at' )->nullable();
	$t->timestamps();
} );
\Illuminate\Support\Facades\Schema::create( 'subscription_items', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->id();
	$t->unsignedBigInteger( 'subscription_id' )->nullable();
	$t->string( 'stripe_id' )->nullable();
	$t->string( 'stripe_product' )->nullable();
	$t->string( 'stripe_price' )->nullable();
	$t->integer( 'quantity' )->nullable();
	$t->string( 'meter_id' )->nullable();
	$t->string( 'meter_event_name' )->nullable();
	$t->timestamps();
} );
\Illuminate\Support\Facades\Schema::create( 'posts', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->id();
	$t->unsignedBigInteger( 'user_id' )->nullable();
	$t->unsignedBigInteger( 'author_id' )->nullable();
	$t->string( 'title' )->nullable();
	$t->string( 'type' )->nullable();
	$t->text( 'body' )->nullable();
	$t->text( 'options' )->nullable();
	$t->integer( 'votes' )->default( 0 );
	$t->integer( 'reads' )->default( 0 );
	// Tier D — posts columns from factory docs (hasPosts/state).
	$t->string( 'user_type' )->nullable();
	$t->boolean( 'published' )->default( false );
	$t->boolean( 'featured' )->default( false );
	$t->boolean( 'delayed' )->default( false );
	$t->timestamp( 'read_at' )->nullable();
	$t->softDeletes();
	$t->timestamps();
} );
// Dedicated `comments` schema — referenced by docs snippets that use
// commentable polymorphic relations and post_id joins. The generic
// fallback loop below would only give it id/user_id/name/body/timestamps,
// which fatals on the polymorphic columns and votes column.
\Illuminate\Support\Facades\Schema::create( 'comments', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->id();
	$t->unsignedBigInteger( 'user_id' )->nullable();
	$t->unsignedBigInteger( 'post_id' )->nullable();
	$t->unsignedBigInteger( 'commentable_id' )->nullable();
	$t->string( 'commentable_type' )->nullable();
	$t->text( 'body' )->nullable();
	$t->integer( 'votes' )->default( 0 );
	$t->timestamp( 'read_at' )->nullable();
	$t->softDeletes();
	$t->timestamps();
} );
// Dedicated `role_user` pivot — docs snippets pass extra pivot columns
// (active, expires) via `->withPivot([...])` which read these columns
// directly. Without them, the join fatals on missing columns.
\Illuminate\Support\Facades\Schema::create( 'role_user', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->unsignedBigInteger( 'role_id' )->nullable();
	$t->unsignedBigInteger( 'user_id' )->nullable();
	$t->boolean( 'active' )->default( true );
	$t->timestamp( 'expires' )->nullable();
	$t->timestamps();
} );
// Dedicated `products` schema — queries page references price/votes/etc.
\Illuminate\Support\Facades\Schema::create( 'products', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->id();
	$t->string( 'name' )->nullable();
	$t->integer( 'price' )->nullable();
	$t->integer( 'votes' )->default( 0 );
	$t->string( 'status' )->nullable();
	$t->string( 'city' )->nullable();
	$t->timestamps();
} );
// Dedicated `flights` schema — has departure/destination columns
// referenced by eloquent / queries pages.
\Illuminate\Support\Facades\Schema::create( 'flights', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->id();
	$t->unsignedBigInteger( 'user_id' )->nullable();
	$t->string( 'name' )->nullable();
	$t->string( 'departure' )->nullable();
	$t->string( 'destination' )->nullable();
	// Tier D — flights columns from eloquent up/insert + replicate docs.
	$t->integer( 'price' )->nullable();
	$t->integer( 'discounted' )->nullable();
	$t->boolean( 'delayed' )->default( false );
	$t->string( 'origin' )->nullable();
	$t->timestamp( 'last_flown' )->nullable();
	$t->unsignedBigInteger( 'last_pilot_id' )->nullable();
	$t->boolean( 'active' )->default( true );
	$t->timestamps();
} );
// Pennant feature flags — `\Laravel\Pennant\Feature` persists to this
// table when its `database` driver is in use. Without the table, every
// snippet that reads or writes a feature value fatals with
// "no such table: features".
\Illuminate\Support\Facades\Schema::create( 'features', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->id();
	$t->string( 'name' );
	$t->string( 'scope' );
	$t->text( 'value' );
	$t->timestamps();
	$t->unique( [ 'name', 'scope' ] );
} );
// Notifications table — for the `database` notification channel that
// docs snippets fire-and-forget via `$user->notify(new X)` or
// `$user->notifications` access.
\Illuminate\Support\Facades\Schema::create( 'notifications', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->uuid( 'id' )->primary();
	$t->string( 'type' );
	$t->morphs( 'notifiable' );
	$t->text( 'data' );
	$t->timestamp( 'read_at' )->nullable();
	$t->timestamps();
} );
// Database cache store tables. config/cache.php defaults CACHE_STORE to
// `database`, so Cache::put/get, RateLimiter, and helpers that lean on the
// cache hit these tables directly. Without them the `cache` / `rate-limiting`
// pages fatal with "no such table: cache" / "cache_locks". Shape mirrors
// laravel's 0001_01_01_000001_create_cache_table migration exactly.
\Illuminate\Support\Facades\Schema::create( 'cache', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->string( 'key' )->primary();
	$t->mediumText( 'value' );
	$t->integer( 'expiration' );
} );
\Illuminate\Support\Facades\Schema::create( 'cache_locks', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->string( 'key' )->primary();
	$t->string( 'owner' );
	$t->integer( 'expiration' );
} );
// `activity_feeds` (Pennant/notifications docs) + `colors` (a one-off docs
// table) — small dedicated seeds so the snippets that touch them resolve
// instead of "no such table".
\Illuminate\Support\Facades\Schema::create( 'activity_feeds', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->id();
	$t->unsignedBigInteger( 'user_id' )->nullable();
	$t->string( 'name' )->nullable();
	$t->text( 'body' )->nullable();
	$t->timestamps();
} );
\Illuminate\Support\Facades\Schema::create( 'colors', function( \Illuminate\Database\Schema\Blueprint $t )
{
	$t->id();
	$t->string( 'name' )->nullable();
	$t->timestamps();
} );
// Misc tables referenced by docs (`patients`, `albums`, `contacts`,
// `sizes`, `corporations`, `incomes`, `membership`, `menu`, `pruned_users`).
// Generic shape — name/body/timestamps + user_id — same as the catch-all
// foreach below, but added here so the names are discoverable when
// extending the corpus.
foreach( [ 'orders', 'accounts', 'addresses', 'roles', 'tags', 'images', 'documents', 'articles', 'books', 'videos', 'podcasts', 'invoices', 'destinations', 'todos', 'customers', 'patients', 'albums', 'contacts', 'sizes', 'corporations', 'incomes', 'membership', 'menu', 'pruned_users', 'merchandise', 'tickets', 'categories' ] as $__seedTable )
{
	if( \Illuminate\Support\Facades\Schema::hasTable( $__seedTable ) )
	{
		continue;
	}
	\Illuminate\Support\Facades\Schema::create( $__seedTable, function( \Illuminate\Database\Schema\Blueprint $t )
	{
		$t->id();
		$t->unsignedBigInteger( 'user_id' )->nullable();
		$t->unsignedBigInteger( 'customer_id' )->nullable();
		$t->string( 'name' )->nullable();
		$t->string( 'title' )->nullable();
		$t->text( 'body' )->nullable();
		$t->integer( 'votes' )->default( 0 );
		$t->integer( 'price' )->nullable();
		// Tier C (B) — extra columns docs snippets reference on the generic
		// catch-all tables: city/state (orders groupBy), phone (contacts
		// join), amount (incomes subquery), start_date (membership orderBy),
		// food (menu raw case). Nullable so every catch-all table tolerates
		// them with zero cascade.
		$t->string( 'city' )->nullable();
		$t->string( 'state' )->nullable();
		$t->string( 'phone' )->nullable();
		$t->integer( 'amount' )->nullable();
		$t->date( 'start_date' )->nullable();
		$t->string( 'food' )->nullable();
		// Tier D — addresses (type/line_1/postcode) + pruned_users
		// (email/email_verified_at) columns on the catch-all tables.
		$t->string( 'type' )->nullable();
		$t->string( 'line_1' )->nullable();
		$t->string( 'postcode' )->nullable();
		$t->string( 'email' )->nullable();
		$t->timestamp( 'email_verified_at' )->nullable();
		$t->boolean( 'active' )->default( true );
		$t->timestamps();
	} );
}
unset( $__seedTable );

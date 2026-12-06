import { expect, test } from '@playwright/test';


test( 'a Rust snippet runs and prints its last value', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/models', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'let post: Option<Post> = Post::find(1).await?;' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'title: "Hello World"' );

	await expect( snippet.locator( '.laravel-snippet-output span' ).filter( { hasText : '"Hello World"' } ).first() ).toBeVisible();
} );


test( 'a Rust snippet that renders an Inertia page prints its HTTP response', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/inertia', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'inertia::render("Dashboard", ()).with_view_data("theme", "dark")' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '<body class="dark">' );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '"component":"Dashboard"' );
} );


test( 'a Rust snippet that defines a test runs the test', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/authentication', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'async fn users_can_log_in(app: Application)' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'test users_can_log_in ... ok' );
} );



test( 'a Rust snippet that defines a handler prints its HTTP response', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/routing', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'pub async fn show(Params((account, user)): Params<(String, u64)>) -> String' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'User 1 on the 1 account' );
} );



test( 'a Rust snippet that defines an input validates an empty input', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/validation', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'pub struct StoreTickets' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'The empty input is valid.' );
} );


test( 'a Rust snippet that defines routes prints the route list', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/routing', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'route.get("/greeting", async || "Hello World");' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '/greeting' );
} );


test( 'a Rust snippet that defines a function prints its value', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/tasks', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'pub async fn export() -> laravel::Result<String>' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'id,total' );
} );


test( 'a Rust snippet that defines a test that fails prints its definition', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/authentication', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'async fn the_dashboard_greets_the_user(app: Application)' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'Defined: the_dashboard_greets_the_user' );
} );

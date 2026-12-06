import { expect, test } from '@playwright/test';


test( 'a Go snippet runs and prints its last value', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/database', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'users, err := db.Select[models.User](ctx, query, "tay%")' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '"name": "Taylor Otwell"' );

	await expect( snippet.locator( '.laravel-snippet-output span' ).filter( { hasText : '"Taylor Otwell"' } ).first() ).toBeVisible();
} );


test( 'a Go snippet that renders an Inertia page prints its HTTP response', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/inertia', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'return inertia.Render("Dashboard")', hasNotText : 'func Dashboard' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '<html lang="en">' );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '"component":"Dashboard"' );
} );


test( 'a Go snippet that defines a test runs the test', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/authentication', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'func TestUsersCanLogIn(t *testing.T)' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '--- PASS: TestUsersCanLogIn' );
} );



test( 'a Go snippet that defines a handler prints its response', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/cookies', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'return web.Text("Saved").WithCookie(cookie.New("theme", "dark", 30*24*time.Hour))' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'Saved' );
} );



test( 'a Go snippet that defines a type prints its zero value', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/database', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'type Timestamps struct' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '"created_at": "0001-01-01T00:00:00Z"' );
} );


test( 'a Go snippet that defines routes prints the route list', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/rate-limiting', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'route.Post("/messages", messages.Store)' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '/messages' );
} );


test( 'a Go snippet that defines a schedule prints the task list', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/scheduling', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 's.Call("sync-invoices", func(ctx context.Context) error' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'sync-invoices' );
} );


test( 'a Go snippet that defines a test that fails prints its definition', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/views', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'func TestTheUsersPageListsUsers(t *testing.T)' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'Defined: TestTheUsersPageListsUsers' );
} );

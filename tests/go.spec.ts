import { expect, test, type Locator, type Page } from '@playwright/test';


async function find( page : Page, text : string ) : Promise<Locator>
{
	const id = await page.locator( '.laravel-snippet' ).filter( { hasText : text } ).first().getAttribute( 'data-snippet-id' );

	return page.locator( `[data-snippet-id="${id}"]` );
}


async function edit( snippet : Locator, from : string, to : string ) : Promise<void>
{
	await snippet.evaluate( ( element, [ from, to ] ) =>
	{
		for( const code of element.querySelectorAll( 'code' ) )
		{
			const walker = document.createTreeWalker( code, NodeFilter.SHOW_TEXT );

			while( walker.nextNode() )
			{
				if( walker.currentNode.nodeValue !== from || walker.currentNode.parentElement?.closest( '.line-number' ) ) continue;

				walker.currentNode.nodeValue = to;

				break;
			}

			code.dispatchEvent( new Event( 'input', { bubbles : true } ) );
		}
	}, [ from, to ] );
}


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


test( 'a Go snippet reads the seeded rows', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/queries', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'titles, err := db.Table("posts").WhereEq("featured", true).Pluck[string](ctx, "title")' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'Database migrations' );
} );


test( 'a Go snippet calls a route of the application', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/testing', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'client.WithHeader("Accept-Language", "fr").Get("/").AssertSee("Bienvenue")' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'Status:200' );
} );


test( 'a Go snippet logs in with the seeded password', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/testing', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'client.Post("/login", url.Values{"email": {user.Email}, "password": {"password"}}).' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'Status:200' );
} );


test( 'a Go snippet reads a value of the sandbox', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/inertia', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'return inertia.Render("Users/Index", inertia.Props{"users": users})' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '"component":"Users/Index"' );
} );


test( 'a Go snippet defines a method on a type of the bundle', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/queues', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'func (ProcessPodcast) JobName() string { return "podcasts.process" }' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'Defined: ProcessPodcast.JobName' );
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


test( 'a Go snippet runs with an edited number', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/model-relationships', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'role, err := model.Related[models.UserRole](&user, "roles").Find(r, 2)' );

	await edit( snippet, '2', '1' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '"name": "admin"', { timeout : 2 * 60 * 1000 } );
} );


test( 'a Go snippet runs with an edited boolean', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/queries', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'db.Table("users").WhereEq("active", true).WhereGe("votes", 100)' );

	await edit( snippet, 'true', 'false' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'select * from "users" where "active" = ? and "votes" >= ? false 100', { timeout : 2 * 60 * 1000 } );
} );


test( 'a Go snippet runs with an edited string and a new element in a list', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/queries', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'ids := []int64{3, 7, 42}' );

	await edit( snippet, '"users"', '"teams"' );
	await edit( snippet, '42', '42, 1' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'select * from "teams" where "id" in (?, ?, ?, ?) 3 7 42 1', { timeout : 2 * 60 * 1000 } );
} );


test( 'a Go snippet runs with a new key in a map', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/responses', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'return web.JSON(map[string]any{"status": "ok", "version": "1.0.0"})' );

	await edit( snippet, '"1.0.0"', '"1.0.0", "waldo": true' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( '"waldo":true', { timeout : 2 * 60 * 1000 } );
} );


test( 'a Go snippet refuses a change outside its values', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/model-relationships', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'role, err := model.Related[models.UserRole](&user, "roles").Find(r, 2)' );

	await edit( snippet, 'Find', 'First' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toHaveText( 'Only the values of this block can change.', { timeout : 2 * 60 * 1000 } );
} );


test( 'a Go snippet refuses a value of the wrong type', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/model-relationships', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'role, err := model.Related[models.UserRole](&user, "roles").Find(r, 2)' );

	await edit( snippet, '2', '"foo"' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toHaveText( 'A value of this block has the wrong type.', { timeout : 2 * 60 * 1000 } );
} );


test( 'a Go snippet that defines a handler refuses an edited value', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/go/docs/cookies', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'return web.Text("Saved").WithCookie(cookie.New("theme", "dark", 30*24*time.Hour))' );

	await edit( snippet, '"Saved"', '"Done"' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toHaveText( 'The values of this block are fixed.', { timeout : 2 * 60 * 1000 } );
} );


test( 'a Go snippet that panics prints the panic and the next run works', async ( { page } ) =>
{
	test.setTimeout( 5 * 60 * 1000 );

	await page.goto( '/go/docs/model-relationships', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'role, err := model.Related[models.UserRole](&user, "roles").Find(r, 2)' );

	await edit( snippet, '"roles"', '"foo"' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'User has no relationship "foo"', { timeout : 2 * 60 * 1000 } );

	await edit( snippet, '"foo"', '"roles"' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );
} );

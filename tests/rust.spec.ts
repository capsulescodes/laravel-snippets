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


test( 'a Rust snippet reads the seeded rows', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/queries', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'let quote: Option<String> = db::table("quotes").order_by(db::random()).value("body").await?;' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( /Simplicity is the ultimate sophistication\.|Well begun is half done\./ );
} );


test( 'a Rust snippet implements a trait for a type of the bundle', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/slack', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'impl ReceivesSlack for Team' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'Defined: impl ReceivesSlack for Team' );
} );


test( 'a Rust snippet reads a value of the sandbox', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/queues', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'db::transaction(async |_tx| {' } ).filter( { hasText : 'let podcast = create!(Podcast { title: &form.title }).await?;' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toHaveText( '()' );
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


test( 'a Rust snippet runs with an edited number', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/models', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'let post: Option<Post> = Post::find(1).await?;' );

	await edit( snippet, '1', '2' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'title: "Rust tips"' );
} );


test( 'a Rust snippet runs with an edited boolean', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/queries', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'let users: Vec<User> = active.order_by("id").limit(20).get().await?;' );

	await edit( snippet, 'true', 'false' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'Taylor Otwell' );
} );


test( 'a Rust snippet runs with an edited string and an edited list of strings', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/queries', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, '.get::<(String, String)>()' );

	await edit( snippet, '"roles"', '"users"' );
	await edit( snippet, '"title"', '"email"' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'taylor@laravel.com' );
} );


test( 'a Rust snippet runs with a new element in a list', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/models', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'let posts = Post::find_many([1, 2, 3]).await?;' );

	await edit( snippet, '1', '7' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'title: "Model relationships"' );

	await edit( snippet, '3', '3, 1' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'title: "Hello World"', { timeout : 2 * 60 * 1000 } );
} );


test( 'a Rust snippet runs with a new key in a JSON object', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/testing', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'app.post("/api/posts").json(json!({ "title": "Hello" })).await.assert_created();' );

	await edit( snippet, '"Hello"', '"Hello", "waldo": true' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'waldo' );
} );


test( 'a Rust snippet refuses a change outside its values', async ( { page } ) =>
{
	await page.goto( '/rust/docs/models', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'let post: Option<Post> = Post::find(1).await?;' );

	await edit( snippet, 'find', 'first' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toHaveText( 'Only the values of this block can change.' );
} );


test( 'a Rust snippet refuses a value of the wrong type', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/models', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'let posts = Post::find_many([1, 2, 3]).await?;' );

	await edit( snippet, '1', '"foo"' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toHaveText( 'A value of this block has the wrong type.', { timeout : 2 * 60 * 1000 } );
} );


test( 'a Rust snippet that defines a function refuses an edited value', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/queries', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'pub async fn show(Params(id): Params<i64>) -> laravel::Result<Json<User>>' );

	await edit( snippet, '404', '403' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toHaveText( 'The values of this block are fixed.', { timeout : 2 * 60 * 1000 } );
} );


test( 'a Rust snippet that panics prints the panic and the next run works', async ( { page } ) =>
{
	test.setTimeout( 5 * 60 * 1000 );

	await page.goto( '/rust/docs/testing', { waitUntil : 'domcontentloaded' } );

	const snippet = await find( page, 'app.get("/custom").await.assert_status(418);' );

	await edit( snippet, '418', '200' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'expected status 200 OK, got 418', { timeout : 2 * 60 * 1000 } );

	await edit( snippet, '200', '418' );

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );
} );

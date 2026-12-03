import { expect, test } from '@playwright/test';


test( 'a Rust snippet runs and prints its last value', async ( { page } ) =>
{
	test.setTimeout( 3 * 60 * 1000 );

	await page.goto( '/rust/docs/0.x/models', { waitUntil : 'domcontentloaded' } );

	const snippet = page.locator( '.laravel-snippet' ).filter( { hasText : 'let post: Option<Post> = Post::find(1).await?;' } ).first();

	await snippet.locator( '.laravel-snippet-run' ).click();

	await expect( snippet.locator( '.laravel-snippet-status' ) ).toHaveText( /^\d+ ms$/, { timeout : 2 * 60 * 1000 } );

	await expect( snippet.locator( '.laravel-snippet-output' ) ).toContainText( 'title: "Hello World"' );

	await expect( snippet.locator( '.laravel-snippet-output span' ).filter( { hasText : '"Hello World"' } ).first() ).toBeVisible();
} );

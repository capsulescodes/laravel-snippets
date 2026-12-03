import { expect, test } from '@playwright/test';


test( 'the report of a language links to the report of the other languages', async ( { page } ) =>
{
	await page.goto( '/rust/report', { waitUntil : 'domcontentloaded' } );

	await expect( page.locator( 'h1' ) ).toHaveText( 'Snippets report' );

	await expect( page.getByText( 'Laravel Rust 0.x' ) ).toBeVisible();

	const languages = page.getByRole( 'navigation', { name : 'Documentation language' } );

	await expect( languages.getByRole( 'link', { name : 'Rust' } ) ).toHaveAttribute( 'aria-current', 'page' );

	await languages.getByRole( 'link', { name : 'Go' } ).click();

	await page.waitForURL( '**/go/report' );

	await expect( page.getByText( 'Laravel Go 0.x' ) ).toBeVisible();
} );


test( 'the report of a language shows the version of its documentation', async ( { page } ) =>
{
	await page.goto( '/php/report', { waitUntil : 'domcontentloaded' } );

	await expect( page.getByRole( 'combobox', { name : 'Documentation version' } ) ).toHaveText( '13.x' );

	await page.goto( '/rust/report', { waitUntil : 'domcontentloaded' } );

	await expect( page.getByRole( 'combobox', { name : 'Documentation version' } ) ).toHaveText( '0.x' );
} );

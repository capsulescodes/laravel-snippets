import { expect, test } from '@playwright/test';


test( 'the docs of a language link to the docs of the other languages', async ( { page } ) =>
{
	await page.goto( '/php/docs/13.x/collections', { waitUntil : 'domcontentloaded' } );

	const languages = page.getByRole( 'navigation', { name : 'Documentation language' } );

	await expect( languages ).toHaveCount( 1 );

	await expect( languages.getByRole( 'link', { name : 'PHP' } ) ).toHaveAttribute( 'aria-current', 'page' );

	await expect( page.getByRole( 'combobox', { name : 'Documentation version' } ) ).toHaveText( '13.x' );

	await languages.getByRole( 'link', { name : 'Rust' } ).click();

	await page.waitForURL( '**/rust/docs/0.x/installation' );

	await expect( languages.getByRole( 'link', { name : 'Rust' } ) ).toHaveAttribute( 'aria-current', 'page' );

	await expect( page.getByRole( 'combobox', { name : 'Documentation version' } ) ).toHaveText( '0.x' );
} );


test( 'the menu of a small screen opens the navigation next to the languages', async ( { page } ) =>
{
	await page.setViewportSize( { width : 390, height : 900 } );

	await page.goto( '/go/docs/0.x/installation', { waitUntil : 'domcontentloaded' } );

	const menu = page.getByRole( 'button', { name : 'Menu', exact : true } );

	await expect( page.getByRole( 'navigation', { name : 'Documentation language' } ) ).toBeVisible();

	await expect( menu ).toHaveAttribute( 'aria-expanded', 'false' );

	await menu.click();

	await expect( menu ).toHaveAttribute( 'aria-expanded', 'true' );

	await expect( page.getByRole( 'link', { name : 'Installation', exact : true } ) ).toBeVisible();
} );

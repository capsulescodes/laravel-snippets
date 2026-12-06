import { expect, test } from '@playwright/test';


test( 'the docs of a language link to the docs of the other languages', async ( { page } ) =>
{
	await page.goto( '/php/docs/collections', { waitUntil : 'domcontentloaded' } );

	const languages = page.getByRole( 'navigation', { name : 'Documentation language' } );

	await expect( languages ).toHaveCount( 1 );

	await expect( languages.getByRole( 'link', { name : 'PHP' } ) ).toHaveAttribute( 'aria-current', 'page' );

	await expect( page.getByRole( 'combobox', { name : 'Documentation version' } ) ).toHaveText( '13.x' );

	await languages.getByRole( 'link', { name : 'Rust' } ).click();

	await page.waitForURL( '**/rust/docs/installation' );

	await expect( languages.getByRole( 'link', { name : 'Rust' } ) ).toHaveAttribute( 'aria-current', 'page' );

	await expect( page.getByRole( 'combobox', { name : 'Documentation version' } ) ).toHaveText( '0.x' );
} );


test( 'the menu of a small screen opens the navigation next to the languages', async ( { page } ) =>
{
	await page.setViewportSize( { width : 390, height : 900 } );

	await page.goto( '/go/docs/installation', { waitUntil : 'domcontentloaded' } );

	const menu = page.getByRole( 'button', { name : 'Menu', exact : true } );

	await expect( page.getByRole( 'navigation', { name : 'Documentation language' } ) ).toBeVisible();

	await expect( menu ).toHaveAttribute( 'aria-expanded', 'false' );

	await menu.click();

	await expect( menu ).toHaveAttribute( 'aria-expanded', 'true' );

	await expect( page.getByRole( 'link', { name : 'Installation', exact : true } ) ).toBeVisible();
} );


test( 'the docs root of a language shows its installation page without the markdown copy', async ( { page } ) =>
{
	await page.goto( '/php/docs', { waitUntil : 'domcontentloaded' } );

	await expect( page ).toHaveURL( /\/php\/docs$/ );

	await expect( page.locator( 'h1' ) ).toHaveText( 'Installation' );

	await expect( page.getByText( 'On this page' ) ).toBeVisible();

	await expect( page.getByRole( 'button', { name : 'Copy as markdown' } ) ).toHaveCount( 0 );

	await page.goto( '/php/docs/installation', { waitUntil : 'domcontentloaded' } );

	await expect( page.getByRole( 'button', { name : 'Copy as markdown' } ) ).toBeVisible();
} );


test( 'the version select is as wide as the longest version of laravel.com', async ( { page } ) =>
{
	const version = page.getByRole( 'combobox', { name : 'Documentation version' } );

	for( const [ path, length ] of [ [ '/php/docs', 6 ], [ '/rust/docs', 4 ] ] as const )
	{
		await page.goto( path, { waitUntil : 'domcontentloaded' } );

		await expect.poll( () => version.evaluate( ( select, length ) =>
		{
			const probe = document.createElement( 'span' );

			const style = getComputedStyle( select );

			probe.style.cssText = `display:inline-block;font-family:${style.fontFamily};font-size:${style.fontSize};width:${length}ch`;

			document.body.append( probe );

			const width = Math.ceil( probe.getBoundingClientRect().width ) + 2 * parseFloat( getComputedStyle( document.documentElement ).fontSize );

			probe.remove();

			return Math.round( select.getBoundingClientRect().width ) - width;
		}, length ) ).toBe( 0 );
	}
} );


test( 'an unknown address redirects to the docs root of PHP', async ( { page } ) =>
{
	await page.goto( '/php/docs/13.x/installation', { waitUntil : 'domcontentloaded' } );

	await expect( page ).toHaveURL( /\/php\/docs$/ );

	await expect( page.locator( 'h1' ) ).toHaveText( 'Installation' );
} );


test( 'a Markdown table shows as a table', async ( { page } ) =>
{
	await page.goto( '/rust/docs/inertia', { waitUntil : 'domcontentloaded' } );

	await expect( page.locator( '.table-wrapper' ).getByRole( 'columnheader', { name : 'In the root view' } ) ).toBeVisible();
} );

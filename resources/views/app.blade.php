<!DOCTYPE html>

<html lang="en">

	<head>

		<meta charset="utf-8">

		<meta name="viewport" content="width=device-width,initial-scale=1">

		<link rel="apple-touch-icon" sizes="180x180" href="{{ asset( 'laravel-docs-assets/apple-touch-icon.png' ) }}">

		<link rel="icon" type="image/png" sizes="32x32" href="{{ asset( 'laravel-docs-assets/favicon-32x32.png' ) }}">

		<link rel="icon" type="image/png" sizes="16x16" href="{{ asset( 'laravel-docs-assets/favicon-16x16.png' ) }}">

		<link rel="mask-icon" href="{{ asset( 'laravel-docs-assets/safari-pinned-tab.svg' ) }}" color="#ff2d20">

		<link rel="shortcut icon" href="{{ asset( 'laravel-docs-assets/favicon.ico' ) }}">

		@vite( [ 'resources/css/app.css', 'resources/ts/app.ts' ] )

		<link rel="stylesheet" href="{{ config('docs.css') }}">

		<script>( function() { try { var p=localStorage.getItem( 'laravel-theme' ), d = p ==='dark' || ( p !== 'light' && matchMedia( '(prefers-color-scheme: dark)' ).matches ); document.documentElement.setAttribute( 'data-theme', d ? 'dark':'light' ) } catch(e ) {} } )()</script>

		<script>[ '420 1em Timeless Sans', '500 1em Timeless Sans', 'italic 420 1em Timeless Sans', '1em IBM Plex Mono' ].forEach( function( font ) { document.fonts.load( font ) } )</script>

		@inertiaHead

	</head>

	<body class="bg-surface font-sans text-neutral-900 antialiased dark:text-neutral-100 [--laravel-content-padding:1.5rem] md:[--laravel-content-padding:3rem] lg:[--laravel-content-padding:4rem] [--minimal-gutter:2rem]">

		@inertia

	</body>

</html>

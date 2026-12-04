<?php

declare( strict_types = 1 );

namespace App\Http\Controllers;

use App\Services\Markdown;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;


final class DocsController
{
	public function index( Markdown $markdown, string $language ) : Response
	{
		return $this->show( $markdown, $language, 'installation' )->with( 'markdown', null );
	}

	public function show( Markdown $markdown, string $language, string $page ) : Response
	{
		$docs = config( "docs.languages.{$language}" );

		$root = $docs[ 'root' ];

		$path = $root . DIRECTORY_SEPARATOR . $page . '.md';

		if( ! File::exists( $path ) || ! str_starts_with( realpath( $path ) ?: '', realpath( $root ) ?: '' ) ) throw new NotFoundHttpException();

		$source = file_get_contents( $path );

		$rendered = $markdown->render( $source, $language );

		preg_match( '/^#\s+(.+)$/m', $source, $titleMatch );

		$title = $titleMatch[ 1 ] ?? ucfirst( str_replace( '-', ' ', $page ) );

		return Inertia::render( 'Docs', [
			'title' => $title,
			'slug' => $page,
			'language' => $language,
			'version' => $docs[ 'version' ],
			'master' => $docs[ 'master' ],
			'api' => $docs[ 'api' ],
			'languages' => collect( config( 'docs.languages' ) )->map( fn( array $docs, string $language ) => [ 'language' => $language, 'label' => $docs[ 'label' ] ] )->values(),
			'body' => $rendered[ 'body' ],
			'markdown' => $source,
			'snippets' => $rendered[ 'snippets' ],
			'sections' => $this->sections( $root )
		] );
	}


	private function sections( string $root ) : array
	{
		$path = $root . DIRECTORY_SEPARATOR . 'documentation.md';

		if( ! File::exists( $path ) ) return [];

		$sections = [];

		foreach( explode( "\n", file_get_contents( $path ) ) as $line )
		{
			if( preg_match( '/^-\s+##\s+(.+)$/', $line, $match ) )
			{
				$sections[] = [ 'title' => trim( $match[ 1 ] ), 'links' => [] ];

				continue;
			}

			if( $sections !== [] && preg_match( '/^\s+-\s+\[(.+?)\]\((?:\/docs\/\{\{version\}\}\/)?([a-z0-9\-]+)(?:\.md)?\)/', $line, $match ) )
			{
				$sections[ array_key_last( $sections ) ][ 'links' ][] = [ 'label' => $match[ 1 ], 'slug' => $match[ 2 ] ];
			}
		}

		return $sections;
	}
}

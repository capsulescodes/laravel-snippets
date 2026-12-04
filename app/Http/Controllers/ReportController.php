<?php

declare( strict_types = 1 );

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;
use Inertia\Response;


final class ReportController
{
	public function show( string $language ) : Response
	{
		$docs = config( "docs.languages.{$language}" );

		$results = $this->loadResults( $language );

		return Inertia::render( 'Report', [
			'language' => $language,
			'version' => $docs[ 'version' ],
			'master' => $docs[ 'master' ],
			'label' => $docs[ 'label' ],
			'languages' => collect( config( 'docs.languages' ) )->map( fn( array $docs, string $language ) => [ 'language' => $language, 'label' => $docs[ 'label' ] ] )->values(),
			'available' => $results !== [],
			'totals' => $this->totals( $results ),
			'perPageRows' => $this->perPageRows( $results ),
			'buckets' => $this->buckets()
		] );
	}

	public function data( string $language ) : JsonResponse
	{
		return response()->json( [
			'results' => $this->loadResults( $language ),
			'inputs' => $this->loadInputs( $language )
		] );
	}

	private function buckets() : array
	{
		return [
			'ran-ok',
			'ran-with-stderr',
			'ran-exit-nonzero',
			'worker-error',
			'no-output',
			'never-completed',
		];
	}

	private function loadResults( string $language ) : array
	{
		$reportJson = base_path( 'tests/report.json' );
		$resultsDir = base_path( 'tests/results' );

		$results = [];

		if( File::isDirectory( $resultsDir ) )
		{
			$files = collect( File::allFiles( $resultsDir ) )
						->filter( fn( $file ) => str_ends_with( $file->getFilename(), '.json' ) )
						->sortBy( fn( $file ) => $file->getRelativePathname() );

			foreach( $files as $file )
			{
				$decoded = json_decode( file_get_contents( $file->getPathname() ), true );

				if( is_array( $decoded ) )
				{
					foreach( $decoded as $row ) $results[] = $row;
				}
			}
		}
		elseif( File::exists( $reportJson ) )
		{
			$decoded = json_decode( file_get_contents( $reportJson ), true );

			if( is_array( $decoded ) ) $results = $decoded;
		}

		$results = array_values( array_filter( $results, fn( $row ) => str_starts_with( $row[ 'page' ] ?? '', "{$language}/" ) ) );

		usort( $results, function( $a, $b )
		{
			$pageCmp = strcmp( ( $a[ 'page' ] ?? '' ), ( $b[ 'page' ] ?? '' ) );

			return $pageCmp !== 0 ? $pageCmp : ( ( $a[ 'index' ] ?? 0 ) - ( $b['index'] ?? 0 ) );
		} );

		return $results;
	}

	private function loadInputs( string $language ) : array
	{
		$root = config( "docs.languages.{$language}.root" );

		if( ! File::isDirectory( $root ) ) return [];

		$inputs = [];

		foreach( File::files( $root ) as $file )
		{
			if( ! str_ends_with( $file->getFilename(), '.md' ) ) continue;

			preg_match_all( "/```{$language}\n([\s\S]*?)\n```/", $file->getContents(), $matches );

			$inputs[ $language . '/' . $file->getBasename( '.md' ) ] = $matches[ 1 ];
		}

		return $inputs;
	}

	private function totals( array $results ) : array
	{
		$totals = array_fill_keys( $this->buckets(), 0 );

		foreach( $results as $r )
		{
			$b = ( $r[ 'bucket' ] ?? '' );

			if( isset( $totals[ $b ] ) ) $totals[$b]++;
		}

		return $totals;
	}

	private function perPageRows( array $results ) : array
	{
		$buckets = $this->buckets();

		$perPage = [];

		foreach( $results as $r )
		{
			$page = ( $r[ 'page' ] ?? '' );

			if( ! isset( $perPage[ $page ] ) ) $perPage[ $page ] = array_fill_keys( $buckets, 0 );

			$b = ( $r[ 'bucket' ] ?? '' );

			if( isset( $perPage[ $page ][ $b ] ) ) $perPage[ $page ][ $b ]++;
		}

		$rows = [];

		foreach( $perPage as $page => $counts )
		{
			$total = array_sum( $counts );

			$rows[] = [ 'page' => $page, ...$counts, 'total' => $total ];
		}

		usort( $rows, fn( $a, $b ) => strcmp( $a[ 'page' ], $b[ 'page' ] ) );

		return $rows;
	}
}

<?php

declare( strict_types = 1 );

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;


final class BundleBuildCommand extends Command
{
	protected $signature = 'bundle:build {language? : A language of config/docs.php ; all languages when absent}';

	protected $description = 'Build the snippet runtime app of each language in bundles/ and write it into a Kandelo image in binaries/';

	public function handle() : int
	{
		$languages = $this->argument( 'language' ) ? [ $this->argument( 'language' ) ] : array_keys( config( 'docs.languages' ) );

		foreach( $languages as $language )
		{
			if( ! File::isDirectory( base_path( "bundles/{$language}" ) ) )
			{
				$this->error( '[ bundle-build ] missing ' . base_path( "bundles/{$language}" ) );

				return self::FAILURE;
			}

			foreach( $this->steps( $language ) as $name => $step )
			{
				$status = $step();

				if( $status === 0 ) continue;

				$this->error( "[ bundle-build ] {$language} {$name} exited with status {$status}" );

				return self::FAILURE;
			}
		}

		return self::SUCCESS;
	}


	private function steps( string $language ) : array
	{
		$bundleDir = base_path( "bundles/{$language}" );

		$image = fn() : int => $this->process( base_path(), [ 'npx', 'tsx', "resources/ts/builders/{$language}.ts" ] );

		return match( $language )
		{
			'php' => [
				'composer install' => fn() : int => $this->process( $bundleDir, [ 'composer', 'install', '--no-dev', '--optimize-autoloader', '--no-interaction', '--prefer-dist' ] ),
				'environment build' => fn() : int => $this->environment( $bundleDir ),
				'database build' => fn() : int => $this->process( $bundleDir, [ 'php', 'bootstrap/snippet-database.php' ] ),
				'image build' => $image
			],
			'rust', 'go' => [
				'snippet compile' => fn() : int => $this->call( 'snippet:compile', [ 'language' => $language ] ),
				'image build' => $image
			]
		};
	}

	private function environment( string $bundleDir ) : int
	{
		if( File::exists( "{$bundleDir}/.env" ) ) return 0;

		File::put( "{$bundleDir}/.env", str_replace( 'APP_KEY=', 'APP_KEY=base64:' . base64_encode( random_bytes( 32 ) ), File::get( "{$bundleDir}/.env.example" ) ) );

		return 0;
	}

	private function process( string $path, array $command ) : int
	{
		return Process::path( $path )->timeout( 3600 )->run( $command, fn( $type, $output ) => $this->output->write( $output ) )->exitCode();
	}
}

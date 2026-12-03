<?php

declare( strict_types = 1 );

namespace App\Console\Commands;

use App\Services\Go;
use App\Services\Rust;
use Illuminate\Console\Command;


final class SnippetCompileCommand extends Command
{
	protected $signature = 'snippet:compile {language : rust or go}';

	protected $description = 'Write each block of the documentation of a language as a module of its bundle and record the compiler error of each block that does not compile';


	public function handle() : int
	{
		return match( $this->argument( 'language' ) )
		{
			'rust' => app( Rust::class )->compile( $this ),
			'go' => app( Go::class )->compile( $this )
		};
	}
}

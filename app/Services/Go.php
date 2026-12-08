<?php

declare( strict_types = 1 );

namespace App\Services;

use Illuminate\Console\Command;
use Illuminate\Contracts\Process\ProcessResult;
use Illuminate\Process\InvokedProcess;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Process;
use League\CommonMark\Environment\Environment;
use League\CommonMark\Extension\CommonMark\CommonMarkCoreExtension;
use League\CommonMark\Extension\CommonMark\Node\Block\FencedCode;
use League\CommonMark\Parser\MarkdownParser;


final class Go
{
	private const ITEM = '/^(?:package|import|func|type|var|const)\b/';

	private const DEFINITION = '/^(?:func (?:\((?:\w+ )?\*?(\w+)[^)]*\) )?(\w+)|(?:type|var|const) (\w+))/m';

	private const STATEMENT = '/^(?:if|for|switch|select|return|break|continue|go|defer|var|const|type|func|goto|import|package)\b|^[^("\'`{]*?(?::=|(?<![=!<>])=(?!=))/';

	private const FUNCTION = '/^func (?:\([^)]*\) )?\w+[(\[]/';

	private const IMPORT = '/^import (?:\((?:\n.*)*?\n\)|.*)$/m';

	private const LITERAL = '/"(?:[^"\\\\\n]|\\\\.)*"|`[^`]*`|\/\/.*$/m';

	private const REFERENCE = '/(?<![\w.])([a-z]\w*)\.(?=[A-Za-z_])/';

	private const CONTEXT = [ 'r' => 'r := scope.Request', 'ctx' => 'ctx := scope.Context', 'client' => 'client := scope.Client', 't' => 't := scope.T', 'cfg' => 'cfg := scope.Config', 'user' => 'user := scope.User', 'post' => 'post := scope.Post', 'order' => 'order := scope.Order', 'podcast' => 'podcast := scope.Podcast', 'comment' => 'comment := scope.Comment', 'photo' => 'photo := scope.Photo', 'invoice' => 'invoice := scope.Invoice', 'role' => 'role := scope.Role', 'tag' => 'tag := scope.Tag', 'video' => 'video := scope.Video', 'project' => 'project := scope.Project', 'form' => 'form := scope.Form', 'author' => 'author := scope.User', 'postIDs' => 'postIDs := []int64{1}', 'pattern' => 'pattern := "^taylor"', 'processes' => 'processes := scope.Processes', 'queued' => 'queued := scope.Queued', 'customer' => 'customer := scope.User', 'profile' => 'profile := scope.Profile', 'interaction' => 'interaction := scope.Interaction', 'emails' => 'emails := scope.Emails', 'sent' => 'sent := scope.Sent', 'texts' => 'texts := scope.Texts', 'broadcasts' => 'broadcasts := scope.Broadcasts', 'env' => 'env := config.ReadEnv(config.Root())', 'team' => 'team := scope.Team', 'now' => 'now := date.Now(scope.Context)', 'chicago' => 'chicago, _ := time.LoadLocation("America/Chicago")', 'q' => 'q := "laravel"', 'id' => 'id := int64(1)', 'users' => 'users := []models.User{scope.User}', 'm' => 'm := new(laravel.Middleware)', 'share' => 'share := func(r *web.Request) (inertia.Props, error) { return inertia.Props{}, nil }', 'invitation' => 'invitation := struct{ ID int64 }{ID: 7}', 'signature' => 'signature := "t=1700000000,v1=5257a869e7ecebeda32affa62cdca3fa51cad7e77a0e56ff536d0ce8e108d8bd"', 'terms' => 'terms := "laravel"', 'err' => "var err error\n\t_ = err", 'User' => 'type User = models.User', 'Post' => 'type Post = models.Post', 'Comment' => 'type Comment = models.Comment', 'Order' => 'type Order = models.Order', 'Podcast' => 'type Podcast = models.Podcast', 'Team' => 'type Team = models.Team', 'Role' => 'type Role = models.Role', 'UserRole' => 'type UserRole = models.UserRole', 'Tag' => 'type Tag = models.Tag', 'Video' => 'type Video = models.Video', 'Image' => 'type Image = models.Image', 'Profile' => 'type Profile = models.Profile', 'Subscriber' => 'type Subscriber = models.Subscriber', 'Environment' => 'type Environment = models.Environment', 'Deployment' => 'type Deployment = models.Deployment', 'ProcessPodcast' => 'type ProcessPodcast = jobs.ProcessPodcast' ];

	private const STATE = [ 'shape' => 'statements', 'context' => [], 'unused' => [], 'discards' => [], 'voids' => [], 'alternates' => [], 'types' => [], 'skipped' => 0 ];

	private const SIGNATURE = "import sandbox \"app/sandbox\"\n%s\nfunc Snippet(scope sandbox.Scope) (string, error) {\n%s";

	private const SHAPES = [
		'route' => [ "import __config \"go.laravel.com/config\"\nimport __routing \"go.laravel.com/routing\"\n", "\treturn scope.Routes(func(route *__routing.Router, cfg *__config.Config) {\n", "\n\t}), nil\n}\n" ],
		's' => [ "import __context \"context\"\nimport __schedule \"go.laravel.com/schedule\"\n", "\treturn scope.Schedule(func(ctx __context.Context, s *__schedule.Schedule) {\n", "\n\t}), nil\n}\n" ],
		'c' => [ "import __context \"context\"\nimport __console \"go.laravel.com/console\"\n", "\treturn scope.Console(func(ctx __context.Context, c *__console.Console) error {\n", "\n\treturn nil\n\t}), nil\n}\n" ],
		'table' => [ "import __schema \"go.laravel.com/schema\"\n", "\treturn scope.Table(func(table *__schema.Blueprint) {\n", "\n\t})\n}\n" ]
	];

	private const OPTIONS = "import __laravel \"go.laravel.com\"\n";

	private const MARKER = '//line snippet.block:';

	private const SNIPPET = "\nfunc Snippet(scope ";

	private const SERVER = 'http://127.0.0.1:8766';

	private const EMPTY = '/^(?:\{\}|\[\]|\S*\(nil\))?$|<nil>|SQL logic error/';

	private const SANDBOX = "import __sandbox \"app/sandbox\"\n";

	private const ROUTING = "import __config \"go.laravel.com/config\"\nimport __routing \"go.laravel.com/routing\"\n";

	private const RUN = "\nfunc Snippet(scope __sandbox.Scope) (string, error) {\n";

	private const TEST = '/^(func (Test\w+)\(\w+ )\*testing\.T\)/m';

	private const SIGNATURE_ITEM = '/^func (\w+)\(([^)]*)\) ?([^{\n]*)\{$/m';

	private const RECEIVER = '/^func \((?:\w+ )?\*?(\w+)\)/m';

	private const STRUCT = '/^type (\w+) struct\b/m';

	private const MODELS = [ 'User', 'Post', 'Order', 'Podcast', 'Comment', 'Photo', 'Invoice', 'Role', 'Tag', 'Video', 'Project', 'Team' ];

	private const ARGUMENTS = [ '*web.Request' => 'scope.Request', 'context.Context' => 'scope.Context', '*config.Config' => 'scope.Config', 'testing.TB' => 'scope.T', 'int64' => '1', 'string' => '"laravel"' ];

	private const VALUE = '/(?(DEFINE)(?<str>"(?:[^"\\\\\n]|\\\\.)*")(?<raw>`[^`]*`)(?<chr>\'(?:[^\'\\\\\n]|\\\\(?:x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|.))\')(?<num>-?\d[\d_]*(?:\.\d+)?)(?<type>(?:\[\]|\*)*(?:map\[(?&type)\](?&type)|interface\{\}|[A-Za-z_][\w.]*))(?<item>(?&str)|(?&raw)|(?&chr)|(?&num)|true|false|(?&array)|(?&dict)|(?&items)|(?&pairs))(?<items>\{\s*(?:(?&item)(?:\s*,\s*(?&item))*)?\s*,?\s*\})(?<pairs>\{\s*(?&str)\s*:\s*(?&item)(?:\s*,\s*(?&str)\s*:\s*(?&item))*\s*,?\s*\})(?<array>\[\](?&type)(?&items))(?<dict>map\[(?&type)\](?&type)(?:(?&pairs)|\{\s*\})))\/\/[^\n]*|\/\*.*?\*\/|^import (?:\((?:\n[^\n]*)*?\n\)|[^\n]*)|^\s*const (?:\((?:\n[^\n]*)*?\n\s*\)|[^\n]*)|(?<=[\w\]}*] )(?&raw)(?=\s*(?:\/\/[^\n]*)?$)|\[\d+\](?=[\w*\[])|(?<!&)(?<list>(?&array)|(?&dict))|(?<text>(?&str)|(?&raw))|(?<char>(?&chr))|(?<![\w.])(?<number>(?:(?<=[(\[,=:{])-|(?<=[(\[,=:{] )-)?\d[\d_]*(?:\.\d+)?)(?![\w.])|(?<![\w.])(?<boolean>true|false)(?!\w)/ms';

	private const KINDS = [ 'list', 'text', 'char', 'number', 'boolean' ];

	private const EDITABLE = "\t__sandbox.Editable()\n";

	private const TYPES = [ '/^cannot use __sandbox\.Value\((\d+), .*\) \((?:value|constant)[^)]*\) as (.+?) value in /', '/^(?:default )?type \S+ of __sandbox\.Value\((\d+), .*\) does not match inferred type (.+?) for /', '/^invalid operation: __sandbox\.Value\((\d+), .* \(mismatched types .+? and (.+)\)$/', '/^invalid operation: .*__sandbox\.Value\((\d+), [^()]*\) \(mismatched types (.+?) and .+\)$/' ];

	private const REGISTRY = "package snippets\n\nimport sandbox \"app/sandbox\"\n%s\nvar Run = map[string]func(sandbox.Scope) (string, error){\n%s}\n\nvar Defined = map[string]string{\n%s}\n\nvar Failed = map[string]string{\n%s}\n";


	public function compile( Command $command ) : int
	{
		try
		{
			return $this->snippets( $command );
		}
		finally
		{
			File::deleteDirectory( storage_path( 'framework/cache/kandelo-go/gocache' ) );
		}
	}

	private function snippets( Command $command ) : int
	{
		$bundleDir = base_path( 'bundles/go' );
		$snippetsDir = "{$bundleDir}/snippets";
		$toolchainDir = storage_path( 'framework/cache/kandelo-go' );

		if( ! File::exists( "{$toolchainDir}/go/bin/go" ) )
		{
			$setup = Process::path( base_path( env( 'KANDELO_PATH' ) ) )->timeout( 3600 )->run( [ 'scripts/dev-shell.sh', 'scripts/setup-kandelo-go.sh', $toolchainDir ] );

			if( ! $setup->successful() )
			{
				$command->error( '[ snippet-compile ] the Go toolchain build failed : ' . $setup->errorOutput() );

				return Command::FAILURE;
			}
		}

		File::deleteDirectory( $snippetsDir );
		File::ensureDirectoryExists( $snippetsDir );
		File::put( "{$snippetsDir}/registry.go", $this->registry( [], [], [] ) );

		$download = $this->go( $bundleDir, [ 'GOPROXY' => 'https://proxy.golang.org' ], [ 'mod', 'download' ] );

		if( ! $download->successful() )
		{
			$command->error( '[ snippet-compile ] go mod download failed : ' . $download->errorOutput() );

			return Command::FAILURE;
		}

		$packages = $this->packages( $bundleDir );

		$codes = [];
		$sources = [];
		$states = [];
		$reasons = [];
		$errors = [];
		$definitions = [];
		$verified = [];

		foreach( $this->blocks() as $code )
		{
			$module = self::module( $code );

			$codes[ $module ] = $code;
			$states[ $module ] = self::STATE;
			$sources[ $module ] = $this->sources( $code, $packages, self::STATE );

			File::ensureDirectoryExists( "{$snippetsDir}/{$module}" );
			File::put( "{$snippetsDir}/{$module}/snippet.go", $sources[ $module ][ 0 ] );
		}

		while( true )
		{
			File::put( "{$snippetsDir}/registry.go", $this->registry( $codes, $sources, $errors ) );

			$build = $this->go( $bundleDir, [], [ 'build', '-tags', 'items', './...' ] );

			[ $failed, $foreign ] = $this->errors( $build->errorOutput() );

			$failed = array_intersect_key( $failed, $sources );

			if( $failed === [] && ! $build->successful() )
			{
				$command->error( '[ snippet-compile ] go build failed outside the snippets : ' . ( $foreign[ 0 ] ?? $build->errorOutput() ) );

				return Command::FAILURE;
			}

			if( $failed === [] )
			{
				$runs = array_diff_key( array_filter( $sources, fn( array $alternatives, string $module ) : bool => $this->isItems( $codes[ $module ] ) && str_contains( $alternatives[ 0 ], self::SNIPPET ), ARRAY_FILTER_USE_BOTH ), $verified );

				$verified += $runs;

				$stopped = $this->failures( $bundleDir, array_keys( $runs ) );

				if( $stopped === [] ) break;

				foreach( $stopped as $module )
				{
					$definitions[ $module ] = true;

					$states[ $module ] = [ ...$states[ $module ], 'skipped' => 0 ];

					$sources[ $module ] = $this->sources( $codes[ $module ], $packages, $states[ $module ], false );

					File::put( "{$snippetsDir}/{$module}/snippet.go", $sources[ $module ][ 0 ] );
				}

				$command->line( '[ snippet-compile ] ' . count( $stopped ) . ' of ' . count( $runs ) . ' definitions do not run' );

				continue;
			}

			foreach( $failed as $module => $messages )
			{
				$state = $this->state( $messages, $packages, $states[ $module ] );

				if( ! isset( $reasons[ $module ] ) || ! str_starts_with( $messages[ 0 ][ 'text' ], 'syntax error' ) ) $reasons[ $module ] = $messages[ 0 ][ 'text' ];

				$states[ $module ] = $state ?? [ ...$states[ $module ], 'skipped' => $states[ $module ][ 'skipped' ] + 1 ];

				$sources[ $module ] = array_slice( $this->sources( $codes[ $module ], $packages, $states[ $module ], ! isset( $definitions[ $module ] ) ), $states[ $module ][ 'skipped' ] );

				if( $sources[ $module ] !== [] )
				{
					File::put( "{$snippetsDir}/{$module}/snippet.go", $sources[ $module ][ 0 ] );

					continue;
				}

				$errors[ $module ] = $reasons[ $module ];

				$command->line( "[ snippet-compile ] {$module} : {$errors[ $module ]}", null, 'v' );

				File::deleteDirectory( "{$snippetsDir}/{$module}" );

				unset( $sources[ $module ] );
			}

			$command->line( '[ snippet-compile ] ' . count( $failed ) . ' modules failed, ' . count( $sources ) . ' remain' );
		}

		$command->info( '[ snippet-compile ] ' . count( $sources ) . ' of ' . count( $codes ) . ' blocks compile' );

		return Command::SUCCESS;
	}


	public static function module( string $code ) : string
	{
		return 'snippet_' . substr( sha1( $code ), 0, 12 );
	}


	public static function values( string $code ) : array
	{
		$values = [ 'parts' => [], 'literals' => [] ];

		$end = 0;

		preg_match_all( self::VALUE, $code, $matches, PREG_SET_ORDER | PREG_OFFSET_CAPTURE | PREG_UNMATCHED_AS_NULL );

		foreach( $matches as $match )
		{
			$kind = array_find( self::KINDS, static fn( string $kind ) : bool => isset( $match[ $kind ][ 0 ] ) );

			if( $kind === null ) continue;

			[ $literal, $offset ] = $match[ $kind ];

			$values[ 'parts' ][] = substr( $code, $end, $offset - $end );
			$values[ 'literals' ][] = $literal;

			$end = $offset + strlen( $literal );
		}

		$values[ 'parts' ][] = substr( $code, $end );

		return $values;
	}


	private function go( string $path, array $environment, array $arguments ) : ProcessResult
	{
		$toolchainDir = storage_path( 'framework/cache/kandelo-go' );

		return Process::path( $path )->timeout( 3600 )->env( [ 'GOROOT' => "{$toolchainDir}/go", 'GOPATH' => "{$toolchainDir}/gopath", 'GOCACHE' => "{$toolchainDir}/gocache", 'GOTOOLCHAIN' => 'local', 'GOENV' => 'off', 'GOFLAGS' => '-modcacherw', 'GOPROXY' => 'off', 'CGO_ENABLED' => '0', ...$environment ] )->run( [ "{$toolchainDir}/go/bin/go", ...$arguments ] );
	}

	private function packages( string $bundleDir ) : array
	{
		$list = $this->go( $bundleDir, [], [ 'list', '-e', '-f', '{{.Name}} {{.ImportPath}}', './...', 'go.laravel.com/...', 'std' ] );

		$entries = array_map( static fn( string $line ) : array => explode( ' ', $line ), explode( "\n", trim( $list->output() ) ) );

		$rank = static fn( array $entry ) : array => [ ! str_starts_with( $entry[ 1 ], 'app/' ), ! str_contains( $entry[ 1 ], '.' ), strlen( $entry[ 1 ] ) ];

		usort( $entries, static fn( array $first, array $second ) : int => $rank( $first ) <=> $rank( $second ) );

		$packages = [];

		foreach( $entries as [ $name, $path ] )
		{
			if( $name === '' || $name === 'main' || preg_match( '/\binternal\b|^vendor\/|^app\/snippets/', $path ) ) continue;

			$packages[ $name ][] = $path;
		}

		return $packages;
	}

	private function blocks() : array
	{
		$parser = new MarkdownParser( ( new Environment() )->addExtension( new CommonMarkCoreExtension() ) );

		$blocks = [];

		foreach( File::files( config( 'docs.languages.go.root' ) ) as $file )
		{
			foreach( $parser->parse( $file->getContents() )->iterator() as $node )
			{
				if( ! $node instanceof FencedCode || $node->getInfo() !== 'go' ) continue;

				$blocks[] = $node->getLiteral();
			}
		}

		return $blocks;
	}

	private function registry( array $codes, array $sources, array $errors ) : string
	{
		$isItems = array_map( static fn( array $alternatives ) : bool => ! str_contains( $alternatives[ 0 ], self::SNIPPET ), $sources );

		$runs = array_keys( array_filter( $isItems, static fn( bool $isItems ) : bool => ! $isItems ) );

		$imports = implode( '', array_map( static fn( string $module ) : string => "import {$module} \"app/snippets/{$module}\"\n", $runs ) );

		$entries = implode( '', array_map( static fn( string $module ) : string => "\t\"{$module}\": {$module}.Snippet,\n", $runs ) );

		$definitions = $this->entries( array_map( fn( string $module ) : string => $this->definitions( $codes[ $module ] ), array_combine( array_keys( array_filter( $isItems ) ), array_keys( array_filter( $isItems ) ) ) ) );

		return sprintf( self::REGISTRY, $imports, $entries, $definitions, $this->entries( $errors ) );
	}

	private function entries( array $texts ) : string
	{
		return implode( '', array_map( static fn( string $module, string $text ) : string => "\t\"{$module}\": " . json_encode( $text, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . ",\n", array_keys( $texts ), $texts ) );
	}

	private function definitions( string $code ) : string
	{
		preg_match_all( self::DEFINITION, $code, $matches, PREG_SET_ORDER );

		return implode( "\n", array_map( static fn( array $match ) : string => 'Defined: ' . ( $match[ 3 ] ?? ltrim( "{$match[ 1 ]}.{$match[ 2 ]}", '.' ) ), $matches ) );
	}

	private function state( array $messages, array $packages, array $state ) : array | null
	{
		$next = $state;

		foreach( $messages as [ 'line' => $line, 'text' => $text ] )
		{
			if( preg_match( '/^undefined: (\w+)$/', $text, $match ) && isset( self::SHAPES[ $match[ 1 ] ] ) && $state[ 'shape' ] === 'statements' ) return [ ...$state, 'shape' => $match[ 1 ], 'skipped' => 0 ];

			if( preg_match( '/^undefined: (\w+)$/', $text, $match ) && isset( self::CONTEXT[ $match[ 1 ] ] ) ) $next[ 'context' ][ $match[ 1 ] ] = true;

			if( preg_match( '/^undefined: (\w+)\.\w+$/', $text, $match ) && isset( $packages[ $match[ 1 ] ] ) )
			{
				$alternate = ( $state[ 'alternates' ][ $match[ 1 ] ] ?? 0 ) + 1;

				if( isset( $packages[ $match[ 1 ] ][ $alternate ] ) ) $next[ 'alternates' ][ $match[ 1 ] ] = $alternate;

				if( ! isset( $packages[ $match[ 1 ] ][ $alternate ] ) && isset( self::CONTEXT[ $match[ 1 ] ] ) ) $next[ 'context' ][ $match[ 1 ] ] = true;
			}

			if( preg_match( '/^"([^"]+)" imported(?: as \w+)? and not used$/', $text, $match ) ) $next[ 'unused' ][ $match[ 1 ] ] = true;

			if( $line !== null && preg_match( '/^declared and not used: (\w+)$/', $text, $match ) ) $next[ 'discards' ][ $line ][ $match[ 1 ] ] = true;

			if( $line !== null && str_contains( $text, '(no value) used as value' ) ) $next[ 'voids' ][ $line ] = true;

			foreach( self::TYPES as $pattern )
			{
				if( preg_match( $pattern, $text, $match ) && ! isset( $next[ 'types' ][ $match[ 1 ] ] ) ) $next[ 'types' ][ $match[ 1 ] ] = $match[ 2 ];
			}
		}

		return $next === $state ? null : $next;
	}

	private function imports( string $code, array $packages, array $state ) : string
	{
		preg_match_all( self::REFERENCE, preg_replace( self::LITERAL, '""', $code ), $matches );

		$paths = array_filter( array_map( fn( string $name ) : string | null => $this->path( $name, $packages, $state ), array_combine( $matches[ 1 ], $matches[ 1 ] ) ), static fn( string | null $path ) : bool => $path !== null && ! isset( $state[ 'unused' ][ $path ] ) && ! str_contains( $code, "\"{$path}\"" ) );

		return implode( '', array_map( static fn( string $name, string $path ) : string => "import {$name} \"{$path}\"\n", array_keys( $paths ), $paths ) );
	}

	private function path( string $name, array $packages, array $state ) : string | null
	{
		$path = $packages[ $name ][ $state[ 'alternates' ][ $name ] ?? 0 ] ?? null;

		if( $path === null || isset( $state[ 'context' ][ $name ] ) ) return null;

		return isset( self::CONTEXT[ $name ] ) && ! str_starts_with( $path, 'app/' ) ? null : $path;
	}

	private function binding( array $lines ) : string | null
	{
		$bindings = preg_grep( '/^(?:var \w+ |\w+(?:, \w+)* :=)/', $lines );

		if( $bindings === [] ) return null;

		preg_match( '/^(?:var )?(\w+(?:, \w+)*)/', end( $bindings ), $match );

		$names = array_diff( explode( ', ', $match[ 1 ] ), [ '_' ] );

		return $names === [] ? null : implode( ', ', $names );
	}

	private function isTop( string $line ) : bool
	{
		return $line !== '' && ! ctype_space( $line[ 0 ] ) && ! str_starts_with( $line, '//' ) && ! str_contains( '})]', $line[ 0 ] );
	}

	private function isItems( string $code ) : bool
	{
		$top = array_filter( explode( "\n", $code ), $this->isTop( ... ) );

		return $top !== [] && array_filter( $top, static fn( string $line ) : bool => ! preg_match( self::ITEM, $line ) ) === [];
	}

	private function dumped( array $lines, array $voids ) : array | null
	{
		$statements = [];

		foreach( $lines as $index => $line )
		{
			if( $this->isTop( $line ) || $statements === [] ) $statements[] = [];

			$statements[ array_key_last( $statements ) ][ $index ] = $line;
		}

		$count = 0;

		foreach( $statements as $statement )
		{
			$first = array_key_first( array_filter( $statement, $this->isTop( ... ) ) );
			$last = array_key_last( array_filter( $statement, static fn( string $line ) : bool => trim( $line ) !== '' && ! str_starts_with( ltrim( $line ), '//' ) ) );

			$isVoid = array_intersect_key( $voids, array_flip( array_map( static fn( int $index ) : int => $index + 1, array_keys( $statement ) ) ) ) !== [];

			if( $first === null || $isVoid || preg_match( self::STATEMENT, $lines[ $first ] ) ) continue;

			$end = strlen( rtrim( substr( $lines[ $last ], 0, $this->comment( $lines[ $last ] ) ) ) );

			if( ! preg_match( '/[\w)\]}"`]$/', substr( $lines[ $last ], 0, $end ) ) ) continue;

			$lines[ $last ] = substr_replace( $lines[ $last ], ')', $end, 0 );
			$lines[ $first ] = '__output.Dump(' . $lines[ $first ];

			$count++;
		}

		return $count === 0 ? null : $lines;
	}

	private function declarations( array $lines ) : array
	{
		$starts = array_keys( array_filter( $lines, $this->isTop( ... ) ) );

		if( preg_grep( self::FUNCTION, array_intersect_key( $lines, array_flip( $starts ) ) ) === [] ) return [ $lines, '' ];

		$declarations = '';

		foreach( $starts as $position => $start )
		{
			if( ! preg_match( self::FUNCTION, $lines[ $start ] ) && ! preg_match( '/^(?:type|const)\b/', $lines[ $start ] ) ) continue;

			$length = ( $starts[ $position + 1 ] ?? count( $lines ) ) - $start;

			$declarations .= self::MARKER . ( $start + 1 ) . "\n" . implode( "\n", array_slice( $lines, $start, $length ) ) . "\n";

			array_splice( $lines, $start, $length, array_fill( 0, $length, '' ) );
		}

		return [ $lines, $declarations ];
	}

	private function comment( string $line ) : int
	{
		preg_match_all( self::LITERAL, $line, $matches, PREG_OFFSET_CAPTURE );

		foreach( $matches[ 0 ] as [ $text, $offset ] ) if( str_starts_with( $text, '//' ) ) return $offset;

		return strlen( $line );
	}

	private function discarded( array $lines, array $discards ) : string
	{
		$insertions = [];

		foreach( $discards as $line => $names )
		{
			$depth = 0;

			foreach( array_slice( $lines, $line - 1, null, true ) as $index => $text )
			{
				$text = rtrim( preg_replace_callback( self::LITERAL, static fn( array $match ) : string => $match[ 0 ][ 0 ] === '/' ? '' : '""', $text ) );

				$depth += strlen( preg_replace( '/[^(\[{]/', '', $text ) ) - strlen( preg_replace( '/[^)\]}]/', '', $text ) );

				$isHeader = $index === $line - 1 && preg_match( '/^\s*(?:if|for|switch)\b.*\{$/', $text );

				if( ! $isHeader && ( $depth > 0 || preg_match( '/[.,+\-*\/&|=:<>!]$/', $text ) ) ) continue;

				$insertions[ $index ] = [ ...( $insertions[ $index ] ?? [] ), ...array_map( static fn( string $name ) : string => "_ = {$name}", array_keys( $names ) ) ];

				break;
			}
		}

		foreach( $insertions as $index => $statements ) $lines[ $index ] .= "\n" . implode( "\n", $statements ) . "\n" . self::MARKER . ( $index + 2 );

		return self::MARKER . "1\n" . implode( "\n", $lines );
	}

	private function failures( string $bundleDir, array $modules ) : array
	{
		if( $modules === [] ) return [];

		$this->go( $bundleDir, [], [ 'build', '-o', storage_path( 'framework/cache/kandelo-go/app' ), '.' ] )->throw();

		$server = $this->server( $bundleDir );

		$failed = [];

		foreach( $modules as $module )
		{
			$response = rescue( static fn() => Http::timeout( 60 )->get( self::SERVER . "/api/snippets/{$module}" ), report : false );

			if( $response?->status() === 200 && ! preg_match( self::EMPTY, trim( $response->body() ) ) ) continue;

			$failed[] = $module;

			if( ! $server->running() ) $server = $this->server( $bundleDir );
		}

		$server->stop();

		return $failed;
	}

	private function server( string $bundleDir ) : InvokedProcess
	{
		$server = Process::path( $bundleDir )->forever()->start( [ 'env', '-i', '/bin/bash', '-c', 'set -a && source .env.example && SERVER_PORT=' . parse_url( self::SERVER, PHP_URL_PORT ) . ' && set +a && exec ' . storage_path( 'framework/cache/kandelo-go/app' ) ] );

		retry( 120, static fn() => Http::get( self::SERVER ), 500 );

		return $server;
	}

	private function runs( string $code, string $header, array $discards ) : array
	{
		if( preg_match( '/^(?:\/\/go:build |package main$)/m', $code ) ) return [];

		$module = self::module( $code );

		$open = function( string $code, string $imports ) use( $module, $header, $discards ) : string
		{
			$lines = explode( "\n", $code );

			$package = array_key_first( preg_grep( '/^package \w+/', $lines ) );

			if( $package === null ) return "package {$module}\n\n{$imports}{$header}\n" . $this->discarded( $lines, $discards ) . self::RUN;

			$lines[ $package ] .= "\n{$imports}" . self::MARKER . ( $package + 2 );

			return $this->discarded( $lines, $discards ) . self::RUN;
		};

		if( preg_match_all( self::TEST, $code, $tests ) ) return [ $open( preg_replace( self::TEST, '$1testing.TB)', $code ), self::SANDBOX ) . implode( '', array_map( static fn( string $test ) : string => "\t{$test}(scope.T)\n", $tests[ 2 ] ) ) . "\treturn " . json_encode( implode( '', array_map( static fn( string $test ) : string => "--- PASS: {$test}\n", $tests[ 2 ] ) ) ) . ", nil\n}\n" ];

		if( ! preg_match_all( self::SIGNATURE_ITEM, $code, $functions, PREG_SET_ORDER ) ) return preg_match_all( self::STRUCT, $code, $structs ) ? [ $open( $code, self::SANDBOX ) . "\treturn scope.Output().Dump(" . end( $structs[ 1 ] ) . "{}).String(), nil\n}\n" ] : [];

		[ , $name, $parameters, $return ] = end( $functions );

		$types = [];

		foreach( array_reverse( preg_split( '/\s*,\s*/', trim( $parameters ), -1, PREG_SPLIT_NO_EMPTY ) ) as $parameter ) array_unshift( $types, explode( ' ', $parameter, 2 )[ 1 ] ?? $types[ 0 ] ?? '' );

		$return = trim( $return );

		if( $types === [ '*routing.Router', '*config.Config' ] ) return [ $open( $code, self::SANDBOX ) . "\treturn scope.Routes({$name}), nil\n}\n" ];

		if( $types === [ '*routing.Router' ] ) return [ $open( $code, self::SANDBOX . self::ROUTING ) . "\treturn scope.Routes(func(route *__routing.Router, _ *__config.Config) { {$name}(route) }), nil\n}\n" ];

		if( $types === [ 'context.Context', '*schedule.Schedule' ] ) return [ $open( $code, self::SANDBOX ) . "\treturn scope.Schedule({$name}), nil\n}\n" ];

		$models = array_merge( ...array_map( static fn( string $model ) : array => [ "models.{$model}" => "scope.{$model}", "*models.{$model}" => "&scope.{$model}" ], self::MODELS ) );

		$arguments = array_map( static fn( string $type ) : string | null => self::ARGUMENTS[ $type ] ?? $models[ $type ] ?? null, $types );

		if( in_array( $return, [ '', 'error' ], true ) || in_array( null, $arguments, true ) ) return [];

		$call = "{$name}(" . implode( ', ', $arguments ) . ')';

		if( ! str_ends_with( $return, ', error)' ) ) return [ $open( $code, self::SANDBOX ) . "\treturn scope.Output().Dump({$call}).String(), nil\n}\n" ];

		return [ $open( $code, self::SANDBOX ) . "\tvalue, err := {$call}\n\tif err != nil {\n\t\treturn \"\", err\n\t}\n\n\treturn scope.Output().Dump(value).String(), nil\n}\n" ];
	}

	private function sources( string $code, array $packages, array $state, bool $isRun = true ) : array
	{
		$context = implode( '', array_map( static fn( string $name ) : string => "\t" . self::CONTEXT[ $name ] . "\n", array_keys( $state[ 'context' ] ) ) );

		$embeds = $this->embeds( $code );

		$imports = $this->imports( $context . implode( "\n", $embeds ) . $code, $packages, $state );

		$aliases = implode( "\n", [ ...preg_grep( '/^\ttype /', explode( "\n", $context ) ), ...$embeds ] );

		if( $this->isItems( $code ) ) return [ ...( $isRun ? $this->runs( $code, $imports . $aliases, $state[ 'discards' ] ) : [] ), ( preg_match( '/^\/\/go:build /m', $code ) ? '' : "//go:build items\n\n" ) . ( preg_match( '/^package \w+/m', $code ) ? '' : 'package ' . self::module( $code ) . "\n\n{$imports}{$aliases}\n" ) . $this->discarded( explode( "\n", $code ), $state[ 'discards' ] ) ];

		$forms = $this->forms( $code, $imports, $context, $state );

		$editable = $this->editable( $code, $state[ 'types' ] );

		if( $state[ 'shape' ] !== 'statements' || $editable === $code ) return array_values( array_filter( $forms ) );

		return array_values( array_filter( array_merge( ...array_map( null, $this->forms( $editable, self::SANDBOX . $this->imports( $context . $editable, $packages, $state ), $context . self::EDITABLE, $state ), $forms ) ) ) );
	}

	private function embeds( string $code ) : array
	{
		if( preg_match( '/^package \w+/m', $code ) ) return [];

		preg_match_all( self::RECEIVER, $code, $receivers );

		$types = $this->types();

		$names = array_filter( array_unique( $receivers[ 1 ] ), static fn( string $name ) : bool => isset( $types[ $name ] ) && ! preg_match( "/^type {$name}\b/m", $code ) );

		return array_map( static fn( string $name ) : string => "type {$name} struct{ {$types[ $name ]}.{$name} }", $names );
	}

	private function types() : array
	{
		return once( function() : array
		{
			$types = [];

			foreach( File::allFiles( base_path( 'bundles/go' ) ) as $file )
			{
				if( $file->getExtension() !== 'go' || str_starts_with( $file->getRelativePath(), 'snippets' ) ) continue;

				if( ! preg_match( '/^package (\w+)$/m', $file->getContents(), $package ) || $package[ 1 ] === 'main' ) continue;

				preg_match_all( '/^type ([A-Z]\w*) /m', $file->getContents(), $names );

				foreach( $names[ 1 ] as $name ) $types[ $name ] ??= $package[ 1 ];
			}

			return $types;
		} );
	}

	private function editable( string $code, array $types ) : string
	{
		$values = self::values( $code );

		$editable = '';

		foreach( $values[ 'literals' ] as $index => $literal ) $editable .= $values[ 'parts' ][ $index ] . '__sandbox.Value' . ( isset( $types[ $index ] ) ? "[{$types[ $index ]}]" : '' ) . "({$index}, {$literal})";

		return $editable . end( $values[ 'parts' ] );
	}

	private function forms( string $code, string $imports, string $context, array $state ) : array
	{
		preg_match_all( self::IMPORT, $code, $hoisted );

		$lines = explode( "\n", rtrim( preg_replace_callback( self::IMPORT, static fn( array $match ) : string => str_repeat( "\n", substr_count( $match[ 0 ], "\n" ) ), $code ) ) );

		[ $lines, $declarations ] = $this->declarations( $lines );

		$package = 'package ' . self::module( $code ) . "\n\n";
		$header = $imports . implode( "\n", $hoisted[ 0 ] ) . "\n" . $declarations;
		$body = $this->discarded( $lines, $state[ 'discards' ] );

		if( $state[ 'shape' ] !== 'statements' ) return [ $package . sprintf( self::SIGNATURE, self::SHAPES[ $state[ 'shape' ] ][ 0 ] . $header, $context ) . self::SHAPES[ $state[ 'shape' ] ][ 1 ] . $body . self::SHAPES[ $state[ 'shape' ] ][ 2 ] ];

		$open = $package . sprintf( self::SIGNATURE, $header, $context );

		$dumped = $this->dumped( $lines, $state[ 'voids' ] );
		$binding = $this->binding( $lines );

		return [
			$dumped === null ? null : "{$open}\t__output := scope.Output()\n" . $this->discarded( $dumped, $state[ 'discards' ] ) . "\n\treturn __output.String(), nil\n}\n",
			$binding === null ? null : "{$open}{$body}\n\treturn scope.Output().Dump({$binding}).String(), nil\n}\n",
			"{$open}\treturn scope.Output().Dump(func() (any, error) {\n{$body}\n\treturn nil, nil\n\t}()).String(), nil\n}\n",
			$package . sprintf( self::SIGNATURE, self::OPTIONS . $header, $context ) . "\t_ = __laravel.Options{\n{$body}\n\t}\n\treturn \"\", nil\n}\n",
			"{$open}\treturn scope.Output().Dump(func() any {\n{$body}\n\treturn nil\n\t}()).String(), nil\n}\n",
			"{$open}\tvar _ struct {\n{$body}\n\t}\n\treturn \"\", nil\n}\n",
			"{$open}\treturn scope.Output().Dump(map[string]any{\n{$body}\n\t}).String(), nil\n}\n"
		];
	}

	private function errors( string $output ) : array
	{
		$failed = [];
		$foreign = [];
		$package = null;

		foreach( explode( "\n", $output ) as $line )
		{
			if( str_starts_with( $line, '# ' ) ) $package = preg_match( '/snippet_[0-9a-f]{12}/', $line, $match ) ? $match[ 0 ] : null;

			if( $line === '' || $line[ 0 ] === '#' || ctype_space( $line[ 0 ] ) ) continue;

			$module = preg_match( '/snippets\/(snippet_[0-9a-f]{12})\//', $line, $match ) ? $match[ 1 ] : $package;

			if( $module === null ) $foreign[] = $line;

			if( $module === null ) continue;

			preg_match( '/snippet\.(go|block):(\d+):(?:\d+:)? (.*)$/', $line, $match );

			$failed[ $module ][] = [ 'line' => ( $match[ 1 ] ?? null ) === 'block' ? (int) $match[ 2 ] : null, 'text' => preg_replace( '/ \(\/[^)]*\)/', '', $match[ 3 ] ?? $line ) ];
		}

		return [ $failed, $foreign ];
	}
}

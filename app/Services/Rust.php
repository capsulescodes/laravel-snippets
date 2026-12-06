<?php

declare( strict_types = 1 );

namespace App\Services;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use League\CommonMark\Environment\Environment;
use League\CommonMark\Extension\CommonMark\CommonMarkCoreExtension;
use League\CommonMark\Extension\CommonMark\Node\Block\FencedCode;
use League\CommonMark\Parser\MarkdownParser;


final class Rust
{
	private const ITEM = '/^(?:(?:pub(?:\([a-z]+\))? )?(?:async )?(?:unsafe )?(?:fn|struct|enum|impl|trait|mod|use|const|static|type|macro_rules!)\b|#!?\[)/';

	private const DEFINITION = '/^(?:pub(?:\([a-z]+\))? )?(?:async )?(?:unsafe )?(?:(?:fn|struct|enum|trait|mod|const|static|type|macro_rules!) (?:mut )?([A-Za-z_][A-Za-z0-9_]*)|(impl\b[^{]*)|([a-z_][a-z0-9_]*): )/m';

	private const STATEMENT = '/^(?:let|if|for|while|loop|match|return|break|continue)\b|^[a-z_][\w.\[\]]*\s*(?:[-+*\/%]|<<|>>)?=(?!=)/';

	private const METHOD = '/^(?:pub(?:\([a-z]+\))? )?(?:async )?fn [a-z_0-9]+\(\s*&?(?:mut )?self\b/m';

	private const FIELD = '/^(?:pub(?:\([a-z]+\))? )?[a-z_][a-z0-9_]*: /m';

	private const RESULT = '/^(?:return )?(?:Ok|Err)\(/m';

	private const END = '/;\s*(?:\/\/.*)?$/';

	private const SHAPES = [ 'route' => 'found macro `route`', 'schedule' => 'cannot find value `schedule`', 'console' => 'cannot find value `console`', 'routing' => 'cannot find value `routing`', 'errors' => 'cannot find value `errors`', 'app' => 'found module `app`', 'table' => 'cannot find value `table`', 'workflow' => 'cannot find value `run`' ];

	private const WORKFLOWS = [ 'crate::workflows::Checkout { order_id: 1 }', 'crate::workflows::OnboardUser { user_id: 1 }', 'crate::workflows::ApproveExpense { expense_id: 1 }', 'crate::workflows::ExpireTrial { user_id: 1, trial_ends_at: laravel::now().timestamp() }', 'crate::workflows::BookTrip { trip_id: 1 }' ];

	private const CONTEXT = [ 'terms' => 'let terms = "hello";', 'id' => 'let id = 1;', 'session' => 'let session = request.session()?;', 'rust' => 'let rust = Tag::find_or_fail(1).await?;', 'release' => 'let release = Tag::find_or_fail(2).await?;', 'total' => 'let total = order.total;', 'order_id' => 'let order_id = order.id;', 'import_id' => 'let import_id = 1;', 'jobs' => 'let jobs = [ImportCsv { import_id: 1, rows: 1..=100 }];', 'expense_id' => 'let expense_id = 1;', 'account_id' => 'let account_id = 1;', 'run_id' => 'let run_id = OnboardUser { user_id: user.id }.start().await?;', 'result' => 'let result = laravel::process::run(["git", "log", "-1", "--format=%h %s"]).await?;', 'server' => 'let server = laravel::process::Process::new(["node", "bootstrap/ssr/app.js"]).forever().start()?;', 'invoice' => 'let invoice = Invoice::find_or_fail(1).await?;', 'customer' => 'let customer = User::find_or_fail(1).await?;', 'profile' => 'let profile = social::User::from(social::User::fake("google-123").raw(json!({ "hd": "example.com", "company": "Laravel" })));', 'export_id' => 'let export_id = 42;', 'comment' => 'let comment = Comment::find_or_fail(1).await?;', 'photo' => 'let photo = Photo::find_or_fail(1).await?;', 'index' => 'let index = 0;', 'rules' => 'let rules = Rules::new();', 'category' => 'let category = Category::find_or_fail(1).await?;', 'env' => 'let env = laravel::config::Env::from_process();', 'now' => 'let now = laravel::now();', 'users' => 'let mut users = User::all().await?;', 'filesystems' => 'let mut filesystems = laravel::config::filesystems::Filesystems::from_env(&laravel::config::Env::from_process());', 'cache' => 'let mut cache = laravel::config::cache::Cache::from_env(&laravel::config::Env::from_process());', 'head' => 'let mut head = laravel::head::HeadConfig::default();', 'redis' => 'let mut redis = laravel::redis::default_connection()?;', 'role' => 'let role = Role::find_or_fail(1).await?;', 'video' => 'let video = Video::find_or_fail(1).await?;', 'project' => 'let project = Project::find_or_fail(1).await?;', 'comments' => 'let mut comments = Comment::all().await?;', 'name' => 'let name = "Taylor Otwell";', 'email' => 'let email = "taylor@laravel.com";', 'password' => 'let password = "password";', 'slug' => 'let slug = "hello-world";', 'tags' => 'let tags = Tag::all().await?;', 'database' => 'let mut database = laravel::config::database::Database::default();' ];

	private const IMPORTS = [ 'use crate::mail::OrderShipped;' => [ 'named `new` found for struct `events::order_shipped::OrderShipped`', 'events::order_shipped::OrderShipped: laravel::mail::Mailable' ], 'use crate::services::Checkout;' => [ 'named `new` found for struct `workflows::checkout::Checkout`' ] ];

	private const SERVICES = '` found for struct `laravel::Application`';

	private const DUPLICATE = 'error[E0592]';

	private const HEADER = "#![allow(unused, dead_code)]\nuse laravel::prelude::*;\nuse crate::prelude::*;\n";

	private const SIGNATURE = 'pub fn snippet<\'a>(mut user: User, mut post: Post, mut order: Order, mut podcast: Podcast, request: Request, tx: &\'a mut laravel::db::AnyTransaction<\'_>) -> std::pin::Pin<Box<dyn std::future::Future<Output = laravel::Result<String>> + Send + \'a>>';

	private const OPEN = self::SIGNATURE . " {\n    Box::pin(async move {\n";

	private const LISTING = "        let result = laravel::testing::MakesConsoleRequests::command(&app, \"%s\").await;\n        Ok(format!(\"{}{}\", result.output(), result.error_output()))\n    })\n}\n";

	private const BINDING = '/^let (?:mut )?([a-z_][a-z0-9_]*)\b/';

	private const REGISTRY_HEADER = "use std::future::Future;\nuse std::pin::Pin;\n\nuse laravel::db::AnyTransaction;\nuse laravel::prelude::*;\n\nuse crate::models::{Order, Podcast, Post, User};\n\n";

	private const REGISTRY_SIGNATURE = 'pub fn run<\'a>(name: &str, user: User, post: Post, order: Order, podcast: Podcast, request: Request, tx: &\'a mut AnyTransaction<\'_>) -> Option<Pin<Box<dyn Future<Output = laravel::Result<Response>> + Send + \'a>>>';

	public function compile( Command $command ) : int
	{
		$bundleDir = base_path( 'bundles/rust' );
		$snippetsDir = "{$bundleDir}/src/snippets";

		File::deleteDirectory( $snippetsDir );
		File::ensureDirectoryExists( $snippetsDir );

		$codes = [];
		$sources = [];
		$shapes = [];
		$contexts = [];
		$errors = [];

		foreach( $this->blocks() as $code )
		{
			$module = self::module( $code );

			$codes[ $module ] = $code;
			$sources[ $module ] = $this->sources( $code, 'statements' );

			File::put( "{$snippetsDir}/{$module}.rs", $sources[ $module ][ 0 ] );
		}

		while( true )
		{
			File::put( "{$bundleDir}/src/snippets.rs", $this->registry( $codes, $sources, $errors ) );

			foreach( [ [ '--features', 'items' ], [] ] as $features )
			{
				$check = Process::path( base_path( env( 'KANDELO_PATH' ) ) )->timeout( 3600 )->run( [ 'scripts/dev-shell.sh', 'bash', '-c', 'cd "$0" && cargo check --ignore-rust-version --message-format=json "$@"', $bundleDir, ...$features ] );

				[ $failed, $foreign ] = $this->errors( $check->output() );

				$failed = array_intersect_key( $failed, $sources );

				if( $failed !== [] || ! $check->successful() ) break;
			}

			if( $failed === [] && ( $foreign !== [] || ! $check->successful() ) )
			{
				$command->error( '[ snippet-compile ] cargo check failed outside the snippets : ' . ( $foreign[ 0 ] ?? $check->errorOutput() ) );

				return Command::FAILURE;
			}

			if( $failed === [] ) break;

			$duplicates = array_filter( $failed, static fn( string $messages ) : bool => str_contains( $messages, self::DUPLICATE ) );

			if( $duplicates !== [] ) $failed = $duplicates;

			foreach( $failed as $module => $messages )
			{
				$shape = $this->isItems( $codes[ $module ] ) ? null : $this->shape( $messages, $shapes[ $module ] ?? null );

				$value = $this->value( $messages, $contexts[ $module ] ?? [], $this->isItems( $codes[ $module ] ) );

				if( $shape !== null ) $shapes[ $module ] = $shape;

				if( $value !== null ) $contexts[ $module ][ $value ] = '        ' . ( self::CONTEXT[ $value ] ?? $value ) . "\n";

				$sources[ $module ] = $shape !== null || $value !== null ? $this->sources( $codes[ $module ], $shapes[ $module ] ?? 'statements', implode( '', $contexts[ $module ] ?? [] ) ) : array_slice( $sources[ $module ], 1 );

				if( $sources[ $module ] !== [] )
				{
					File::put( "{$snippetsDir}/{$module}.rs", $sources[ $module ][ 0 ] );

					continue;
				}

				$errors[ $module ] = strtok( $messages, "\n" );

				$command->line( "[ snippet-compile ] {$module} : {$errors[ $module ]}", null, 'v' );

				File::delete( "{$snippetsDir}/{$module}.rs" );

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


	private function blocks() : array
	{
		$parser = new MarkdownParser( ( new Environment() )->addExtension( new CommonMarkCoreExtension() ) );

		$blocks = [];

		foreach( File::files( config( 'docs.languages.rust.root' ) ) as $file )
		{
			foreach( $parser->parse( $file->getContents() )->iterator() as $node )
			{
				if( ! $node instanceof FencedCode || $node->getInfo() !== 'rust' ) continue;

				$blocks[] = $node->getLiteral();
			}
		}

		return $blocks;
	}

	private function registry( array $codes, array $sources, array $errors ) : string
	{
		$isItems = array_map( fn( string $module ) : bool => $this->isItems( $codes[ $module ] ), array_combine( array_keys( $sources ), array_keys( $sources ) ) );

		$declarations = implode( '', array_map( static fn( string $module, bool $isItems ) : string => ( $isItems ? "#[cfg(feature = \"items\")]\n" : '' ) . "pub mod {$module};\n", array_keys( $isItems ), $isItems ) );

		$arms = implode( '', array_map( static fn( string $module ) : string => "        \"{$module}\" => respond({$module}::snippet(user, post, order, podcast, request, tx)),\n", array_keys( array_filter( $isItems, static fn( bool $isItems ) : bool => ! $isItems ) ) ) );

		$definitions = $this->arms( array_map( fn( string $module ) : string => $this->definitions( $codes[ $module ] ), array_combine( array_keys( array_filter( $isItems ) ), array_keys( array_filter( $isItems ) ) ) ) );

		return self::REGISTRY_HEADER . $declarations . self::REGISTRY_SIGNATURE . " {\n    Some(match name {\n{$arms}        _ => return None,\n    })\n}\n\nfn respond<'a, T: IntoResponse + 'a>(snippet: Pin<Box<dyn Future<Output = laravel::Result<T>> + Send + 'a>>) -> Pin<Box<dyn Future<Output = laravel::Result<Response>> + Send + 'a>> {\n    Box::pin(async move { snippet.await.map(IntoResponse::into_response) })\n}\n\npub fn defined(name: &str) -> Option<&'static str> {\n    match name {\n{$definitions}        _ => None,\n    }\n}\n\npub fn failed(name: &str) -> Option<&'static str> {\n    match name {\n{$this->arms( $errors )}        _ => None,\n    }\n}\n";
	}

	private function arms( array $texts ) : string
	{
		return implode( '', array_map( static fn( string $module, string $text ) : string => "        \"{$module}\" => Some(\"" . addcslashes( $text, '"\\' ) . "\"),\n", array_keys( $texts ), $texts ) );
	}

	private function definitions( string $code ) : string
	{
		preg_match_all( self::DEFINITION, $code, $matches, PREG_SET_ORDER );

		return implode( "\n", array_map( static fn( array $match ) : string => 'Defined: ' . trim( preg_replace( '/\s+/', ' ', $match[ 3 ] ?? $match[ 2 ] ?? $match[ 1 ] ) ), $matches ) );
	}

	private function shape( string $messages, string | null $current ) : string | null
	{
		if( $current !== null ) return $current === 'app' && str_contains( $messages, self::SERVICES ) ? 'services' : null;

		foreach( self::SHAPES as $shape => $needle )
		{
			if( str_contains( $messages, $needle ) ) return $shape;
		}

		return null;
	}

	private function value( string $messages, array $context, bool $isItems ) : string | null
	{
		foreach( array_diff_key( $isItems ? [] : self::CONTEXT, $context ) as $value => $statement )
		{
			if( preg_match( "/cannot find value `{$value}`|expected value, found (?:module|macro) `{$value}`/", $messages ) ) return $value;
		}

		foreach( array_diff_key( self::IMPORTS, $context ) as $import => $needles )
		{
			if( array_filter( $needles, static fn( string $needle ) : bool => str_contains( $messages, $needle ) ) !== [] ) return $import;
		}

		return null;
	}

	private function binding( string $code ) : string | null
	{
		$bindings = preg_grep( self::BINDING, explode( "\n", $code ) );

		if( $bindings === [] ) return null;

		preg_match( self::BINDING, end( $bindings ), $match );

		return $match[ 1 ];
	}

	private function isTop( string $line ) : bool
	{
		return $line !== '' && ! ctype_space( $line[ 0 ] ) && ! str_starts_with( $line, '//' ) && ! str_contains( '})].', $line[ 0 ] );
	}

	private function isItems( string $code ) : bool
	{
		$top = array_filter( explode( "\n", $code ), $this->isTop( ... ) );

		return $top !== [] && ! preg_match( '/^\./m', $code ) && array_filter( $top, static fn( string $line ) : bool => ! preg_match( self::ITEM, $line ) && ! preg_match( self::FIELD, $line ) ) === [];
	}

	private function dumped( string $code ) : string | null
	{
		$statements = [];

		foreach( explode( "\n", rtrim( $code ) ) as $line )
		{
			if( $this->isTop( $line ) || $statements === [] ) $statements[] = [];

			$statements[ array_key_last( $statements ) ][] = $line;
		}

		$count = 0;

		foreach( $statements as $index => $lines )
		{
			$last = array_key_last( array_filter( $lines, static fn( string $line ) : bool => trim( $line ) !== '' && ! str_starts_with( ltrim( $line ), '//' ) ) );

			if( $last === null || preg_match( self::ITEM, $lines[ 0 ] ) || preg_match( self::STATEMENT, $lines[ 0 ] ) ) continue;

			$isTail = $index === array_key_last( $statements ) && ! preg_match( '/[;{}]\s*(?:\/\/.*)?$/', $lines[ $last ] );

			if( ! $isTail && ! preg_match( self::END, $lines[ $last ] ) ) continue;

			$lines[ $last ] = preg_replace( self::END, '', $lines[ $last ] );

			array_splice( $lines, $last + 1, 0, '        )));' );
			array_unshift( $lines, '        __output.push_str(&format!("{:#?}\n", (' );

			$statements[ $index ] = $lines;

			$count++;
		}

		return $count === 0 ? null : implode( "\n", array_merge( ...$statements ) );
	}

	private function sources( string $code, string $shape, string $context = '' ) : array
	{
		$lines = explode( "\n", $code );
		$uses = implode( "\n", array_filter( $lines, static fn( string $line ) : bool => str_starts_with( $line, 'use ' ) ) );
		$methods = implode( "\n", array_filter( $lines, static fn( string $line ) : bool => ! str_starts_with( $line, 'use ' ) ) );

		if( $this->isItems( $code ) ) return array_values( array_filter( [ self::HEADER . $context . $code, preg_match( self::METHOD, $code ) ? self::HEADER . $context . "{$uses}\npub struct Snippet;\n\nimpl Snippet {\n{$methods}\n}\n" : null, preg_match( self::FIELD, $code ) ? self::HEADER . "#[laravel::input]\npub struct Snippet {\n{$code}\n}\n" : null ] ) );

		$chain = array_key_first( array_filter( $lines, static fn( string $line ) : bool => str_starts_with( $line, '.' ) ) );
		$isBuilder = $chain !== null && array_filter( array_slice( $lines, 0, $chain ), fn( string $line ) : bool => $this->isTop( $line ) && ! str_starts_with( $line, 'use ' ) ) === [];

		if( $isBuilder ) return [ self::HEADER . self::OPEN . implode( "\n", array_slice( $lines, 0, $chain ) ) . "\n        let app = laravel::Application::configure()\n" . implode( "\n", array_slice( $lines, $chain ) ) . "\n            .try_create()?;\n        Ok(String::new())\n    })\n}\n" ];

		if( $shape === 'route' ) return [ self::HEADER . self::OPEN . $context . "        let app = laravel::Application::configure().with_routing(|routing, _| {\n            routing.web(|route| {\n{$code}\n                ;\n            });\n        }).try_create()?;\n" . sprintf( self::LISTING, 'route:list' ) ];

		if( $shape === 'schedule' ) return [ self::HEADER . self::OPEN . $context . "        let app = laravel::Application::configure().with_schedule(|schedule, _| {\n{$code}\n            ;\n        }).try_create()?;\n" . sprintf( self::LISTING, 'schedule:list' ) ];

		if( $shape === 'console' ) return [ self::HEADER . "#[laravel::console::command(\"" . self::module( $code ) . "\")]\npub async fn command(console: &mut laravel::console::Console) -> laravel::Result<()> {\n{$code}\n    ;\n    Ok(())\n}\n\n" . self::OPEN . "        let app = crate::application::testing().with_commands(|commands, _| {\n            commands.add::<command>();\n        }).try_create()?;\n" . sprintf( self::LISTING, self::module( $code ) ) ];

		if( $shape === 'routing' ) return [ self::HEADER . self::OPEN . $context . "        let app = laravel::Application::configure().with_routing(|routing, _| {\n{$code}\n            ;\n        }).try_create()?;\n" . sprintf( self::LISTING, 'route:list' ) ];

		if( $shape === 'errors' ) return [ self::HEADER . self::OPEN . $context . "        let app = laravel::Application::configure().with_errors(|errors, _| {\n{$code}\n            ;\n        }).try_create()?;\n        Ok(String::new())\n    })\n}\n" ];

		if( $shape === 'services' ) return [ self::HEADER . self::OPEN . $context . "        let app = crate::application::testing().with_services(|app| {\n{$code}\n            ;\n        }).try_create()?;\n        Ok(String::new())\n    })\n}\n" ];

		if( $shape === 'table' ) return [ self::HEADER . self::OPEN . $context . "        let change = tx.schema().create(\"snippets\", |table| {\n{$code}\n            ;\n        });\n        Ok(change.to_sql()?.join(\"\\n\"))\n    })\n}\n" ];

		if( $shape === 'workflow' ) return array_map( static fn( string $workflow ) : string => self::HEADER . 'impl ' . strtok( $workflow, ' ' ) . " {\n    pub async fn " . self::module( $code ) . "(&self, run: &laravel::workflow::Run) -> laravel::Result<()> {\n{$context}{$code}\n        ;\n        Ok(())\n    }\n}\n\n#[derive(laravel::queue::Queueable)]\npub struct Snippet;\n\n#[laravel::workflow::workflow]\nimpl Snippet {\n    async fn handle(self, run: &laravel::workflow::Run) -> laravel::Result<()> {\n        {$workflow}." . self::module( $code ) . "(run).await\n    }\n}\n\n" . self::OPEN . "        use laravel::testing::prelude::*;\n        let app = crate::application::testing().try_create()?;\n        let run = app.workflow(Snippet).await;\n        Ok(format!(\"{run:?}\"))\n    })\n}\n", self::WORKFLOWS );

		$open = self::HEADER . self::OPEN . $context . ( $shape === 'app' ? "        use laravel::testing::prelude::*;\n        let app = crate::application::testing().try_create()?;\n        app.scope(async || -> laravel::Result<String> {\n        let _http = laravel::http::client::fake();\n        let _processes = laravel::process::fake();\n        let _queue = laravel::queue::fake();\n        let _events = laravel::event::fake();\n        let _broadcasts = laravel::broadcast::fake();\n        let _notifications = laravel::notification::fake();\n        let _mail = laravel::mail::fake();\n        let _sms = laravel::sms::fake();\n" : '' );
		$close = $shape === 'app' ? "        }).await\n    })\n}\n" : "    })\n}\n";

		$dumped = $this->dumped( $code );
		$binding = $this->binding( $code );

		return array_values( array_filter( [
			$shape === 'app' ? null : str_replace( 'laravel::Result<String>', 'laravel::Result<laravel::inertia::Page>', $open ) . "        Ok({\n{$code}\n        })\n{$close}",
			$dumped === null ? null : "{$open}        let mut __output = String::new();\n{$dumped}\n        ;\n        Ok(__output)\n{$close}",
			$binding === null ? null : "{$open}{$code}\n        ;\n        Ok(format!(\"{{$binding}:#?}\"))\n{$close}",
			"{$open}        async move {\n{$code}\n            ;\n            Ok::<(), laravel::Error>(())\n        }\n        .await?;\n        Ok(String::new())\n{$close}",
			preg_match( self::RESULT, $code ) ? "{$open}        let __result: std::pin::Pin<Box<dyn std::future::Future<Output = laravel::Result<_>> + Send + '_>> = Box::pin(async move {\n{$code}\n        });\n        Ok(format!(\"{:#?}\", __result.await?))\n{$close}" : null
		] ) );
	}

	private function errors( string $output ) : array
	{
		$failed = [];
		$foreign = [];

		foreach( explode( "\n", $output ) as $line )
		{
			$message = json_decode( $line, true )[ 'message' ] ?? null;

			if( ! is_array( $message ) || ( $message[ 'level' ] ?? null ) !== 'error' ) continue;

			$text = 'error' . ( isset( $message[ 'code' ][ 'code' ] ) ? "[{$message[ 'code' ][ 'code' ]}]" : '' ) . ': ' . ( $message[ 'message' ] ?? '' );

			$modules = [];

			foreach( $message[ 'spans' ] ?? [] as $span )
			{
				for( ; $span !== null; $span = $span[ 'expansion' ][ 'span' ] ?? null )
				{
					$source = str_ends_with( $span[ 'file_name' ] ?? '', 'src/snippets.rs' ) ? ( $span[ 'text' ][ 0 ][ 'text' ] ?? '' ) : ( $span[ 'file_name' ] ?? '' );

					if( preg_match( '/snippet_[0-9a-f]{12}/', $source, $match ) ) $modules[ $match[ 0 ] ] = true;
				}
			}

			if( $modules === [] ) $foreign[] = $text;

			foreach( array_keys( $modules ) as $module ) $failed[ $module ] = ltrim( ( $failed[ $module ] ?? '' ) . "\n" . $text );
		}

		return [ $failed, $foreign ];
	}
}

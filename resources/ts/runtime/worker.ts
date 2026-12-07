/// <reference lib="webworker" />

import { BrowserKernel } from '@kandelo/host/src/browser-kernel-host';
import phpImage from '@image-php?url';
import rustImage from '@image-rust?url';
import goImage from '@image-go?url';

declare const self : DedicatedWorkerGlobalScope;


type Language = 'php' | 'rust' | 'go';

interface WorkerRequest
{
	id : number;
	code : string;
	action ? : 'run' | 'tokenize' | 'rotate';
};

interface ErrorDetail
{
	message : string;
	stack : string | null;
	name : string | null;
};

interface Output
{
	stdout : string;
	stderr : string;
	exitCode : number;
}

interface Server
{
	pid : number;
	exit : Promise<number>;
}


const BUNDLE_DIR = '/bundle';
const INIT_PATH = `${BUNDLE_DIR}/bootstrap/snippet-init.php`;
const CONTEXT_PATH = `${BUNDLE_DIR}/bootstrap/snippet-context.php`;

const PHP_PATH = '/usr/bin/php';
const SERVER_ROOT = '/tmp';

const SNIPPET_URL = '/api/snippets/';
const PANIC_PATH = '/tmp/panic';

const LANGUAGE = self.name as Language;
const IMAGES : Record<Language, string> = { php : phpImage, rust : rustImage, go : goImage };
const PORTS : Record<Language, number> = { php : 8080, rust : 8000, go : 8000 };
const SERVERS : Record<Language, string[]> = { php : [ PHP_PATH, '-S', `127.0.0.1:${PORTS.php}`, '-t', SERVER_ROOT ], rust : [ `${BUNDLE_DIR}/app` ], go : [ `${BUNDLE_DIR}/app` ] };
const HEADERS : Record<Language, Record<string, string>> = { php : {}, rust : {}, go : { host : `127.0.0.1:${PORTS.go}` } };
const SERVER_LOG = /^\[[^\]]*\] (?:127\.0\.0\.1:\d+ |PHP [\d.]+ Development Server ).*\n/gm;
const SNIPPET_PATH = `${SERVER_ROOT}/snippet.php`;
const WRAPPER_URL = '/wrapper.php';
const TOKENIZER_URL = '/tokenizer.php';
const EXIT_HEADER = 'x-exit-code';


function describeError( error : unknown ) : ErrorDetail
{
	if( error && typeof error === 'object' )
	{
		const err = error as Partial<Error>;

		return {
			message : err.message ?? String( error ),
			stack : err.stack ?? null,
			name : err.name ?? null,
		};
	}

	return { message : String( error ), stack : null, name : null };
}


self.addEventListener( 'error', event =>
{
	const detail = {
		message : event.message || '(no message)',
		filename : event.filename || null,
		lineno : event.lineno ?? null,
		colno : event.colno ?? null,
		error : event.error ? describeError( event.error ) : null,
	};

	console.error( '[ snippet-worker ] window.error :', detail, event );

	self.postMessage( { type : 'fatal', stage : 'error-event', ...detail } );
} );


self.addEventListener( 'unhandledrejection', event =>
{
	const detail = describeError( event.reason );

	console.error( '[ snippet-worker ] unhandledrejection :', detail, event );

	self.postMessage( { type : 'fatal', stage : 'unhandledrejection', ...detail } );
} );


const PROGRESS_BYTES_ESTIMATE = 36 * 1024 * 1024;
const PROGRESS_BYTES_CAP = 95;

let bytesReceived = 0;
let bytesTotal = 0;
let lastProgressPost = 0;


function postProgress() : void
{
	const now = performance.now();

	if( now - lastProgressPost < 100 ) return;

	lastProgressPost = now;

	const denom = Math.max( bytesTotal, PROGRESS_BYTES_ESTIMATE );

	const percentage = Math.min( PROGRESS_BYTES_CAP, Math.floor( ( bytesReceived / denom ) * PROGRESS_BYTES_CAP ) );

	self.postMessage( { type : 'progress', percent : percentage } );
}


const originalFetch = self.fetch.bind( self );

self.fetch = async function trackedFetch( input : RequestInfo | URL, init ? : RequestInit ) : Promise<Response>
{
	const response = await originalFetch( input, init );

	if( ! response.ok || ! response.body ) return response;

	const contentLength = parseInt( response.headers.get( 'content-length' ) || '0', 10 );

	if( contentLength > 0 ) bytesTotal += contentLength;

	const progress = new TransformStream<Uint8Array, Uint8Array>( {

		transform( chunk, controller )
		{
			bytesReceived += chunk.byteLength;

			postProgress();

			controller.enqueue( chunk );
		}
	} );

	return new Response( response.body.pipeThrough( progress ), {
		status : response.status,
		statusText : response.statusText,
		headers : response.headers,
	});
};


const WRAPPER = `<?php
namespace {
	ini_set( 'display_errors', '0' );

	register_shutdown_function( static function () : void
	{
		$__fatal = ( error_get_last()[ 'type' ] ?? 0 ) & ( E_ERROR | E_CORE_ERROR | E_COMPILE_ERROR );

		header( '${EXIT_HEADER}: ' . ( $__fatal ? 255 : ( http_response_code() === 500 ? 1 : 0 ) ) );
	} );

	( static function () : void { require ${JSON.stringify(INIT_PATH)}; } )();

	require ${JSON.stringify(CONTEXT_PATH)};

	$__pre = get_defined_vars();

	$__rewritten = \\__autodump_rewrite( file_get_contents( ${JSON.stringify(SNIPPET_PATH)} ) );

	if( $__rewritten !== null )
	{
		file_put_contents( ${JSON.stringify(SNIPPET_PATH)}, $__rewritten );
	}

	ob_start();

	$__ret = require ${JSON.stringify(SNIPPET_PATH)};

	$__vars = array_filter(
		get_defined_vars(),
		static fn( $v, string $n ) : bool =>
			$n[0] !== '_'
			&& $n !== 'GLOBALS'
			&& ( ! array_key_exists( $n, $__pre ) || $__pre[ $n ] !== $v ),
		ARRAY_FILTER_USE_BOTH
	);

	if( $__ret !== 1 )
	{
		dump( $__ret );
	}
	elseif( $__rewritten === null )
	{
		$__last = array_key_last( $__vars );

		if( $__last !== null )
		{
			dump( $__vars[ $__last ] );
		}
		elseif( ob_get_length() === 0 && ! empty( $GLOBALS[ '__declared_classes' ] ?? [] ) )
		{
			foreach( $GLOBALS[ '__declared_classes' ] as $__cls )
			{
				dump( 'Defined: ' . $__cls );
			}
		}
	}
}
`;

const TOKENIZER = `<?php
	error_reporting(0);
	$tokens = token_get_all(file_get_contents('php://input'));
	if ($_SERVER['QUERY_STRING'] === 'shift') array_shift($tokens);
	$out = [];
	foreach ($tokens as $t) {
		$out[] = is_array($t) ? [token_name($t[0]), $t[1]] : [null, $t];
	}
	echo json_encode($out);
`;


const encoder = new TextEncoder();
const decoder = new TextDecoder();

let stderr = '';
let stderrDecoder = new TextDecoder();

let queue : Promise<unknown> = Promise.resolve();

let server : Server;

const stopped = new WeakSet<Server>();

const kernel = new BrowserKernel( {
	kernelOwnedFs : true,
	onStderr : data => { stderr += stderrDecoder.decode( data, { stream : true } ); }
} );

let initError : unknown = null;

try
{
	server = await boot();

	self.fetch = originalFetch;

	self.postMessage( { type : 'ready' });
}
catch( error )
{
	initError = error;

	console.error( '[ snippet-worker ] init failed :', error );

	self.postMessage( {
		type : 'fatal',
		stage : 'init',
		message : describeError( error ).message,
		stack : describeError( error ).stack,
	} );
}

self.onmessage = async ( event : MessageEvent<WorkerRequest> ) =>
{
	const { id, code, action = 'run' } = event.data;

	if( initError )
	{
		self.postMessage( {
			type : 'fatal',
			stage : 'init',
			message : describeError( initError ).message,
			stack : describeError( initError ).stack,
		} );

		return;
	}

	if( action === 'tokenize' )
	{
		await handleTokenize( id, code );

		return;
	}
	if( action === 'rotate' )
	{
		await handleRotate( id );

		return;
	}

	const tRunStart = performance.now();

	try
	{
		const { stdout, stderr, exitCode } = LANGUAGE !== 'php' ? await request( `${SNIPPET_URL}${code}` ) : await request( WRAPPER_URL, async () => kernel.writeFileToVfs( SNIPPET_PATH, encoder.encode( `<?php\n${stripPhpOpen(code)}\n` ) ) );

		self.postMessage( {
			type : 'result',
			id,
			stdout,
			stderr,
			exitCode,
			tRun : performance.now() - tRunStart
		} );
	}
	catch( error : any )
	{
		const panic = decoder.decode( await kernel.readFileFromVfs( PANIC_PATH ) ?? undefined ).replace( /^panicked at .*\n/, '' );

		if( panic ) await kernel.writeFileToVfs( PANIC_PATH, new Uint8Array() );

		self.postMessage( {
			type : 'result',
			id,
			stdout : '',
			stderr : panic || String( error?.message || error ),
			exitCode : -1,
			tRun : performance.now() - tRunStart
		} );
	}
};


async function boot() : Promise<Server>
{
	const image = new Uint8Array( await ( await fetch( IMAGES[ LANGUAGE ] ) ).arrayBuffer() );

	if( LANGUAGE !== 'php' ) return listen( await kernel.boot( { vfsImage : image, argv : SERVERS[ LANGUAGE ], cwd : BUNDLE_DIR } ) );

	const { exit } = await kernel.boot( { vfsImage : image, argv : [ PHP_PATH, '-v' ], cwd : BUNDLE_DIR } );

	const exitCode = await exit;

	if( exitCode !== 0 ) throw new Error( `PHP boot failed : exit ${exitCode} ${stderr}` );

	await kernel.writeFileToVfs( `${SERVER_ROOT}${WRAPPER_URL}`, encoder.encode( WRAPPER ) );
	await kernel.writeFileToVfs( `${SERVER_ROOT}${TOKENIZER_URL}`, encoder.encode( TOKENIZER ) );

	return startServer();
}


async function startServer() : Promise<Server>
{
	return listen( await kernel.spawnFromVfs( SERVERS[ LANGUAGE ][ 0 ], SERVERS[ LANGUAGE ], { cwd : BUNDLE_DIR } ) );
}


async function listen( started : Server ) : Promise<Server>
{
	started.exit.then( () => stopped.add( started ) );

	while( ! stopped.has( started ) && ! await kernel.pickListenerTarget( PORTS[ LANGUAGE ] ) ) await new Promise( resolve => setTimeout( resolve, 10 ) );

	return started;
}


function request( url : string, prepare ? : () => Promise<void>, body ? : Uint8Array ) : Promise<Output>
{
	const run = queue.then( async () =>
	{
		stderr = '';
		stderrDecoder = new TextDecoder();

		if( stopped.has( server ) ) server = await startServer();

		await prepare?.();

		const response = await kernel.fetchInKernel( PORTS[ LANGUAGE ], { method : body ? 'POST' : 'GET', url, headers : HEADERS[ LANGUAGE ], body : body ?? null } );

		const text = decoder.decode( response.body );
		const isOk = response.status === 200;

		if( LANGUAGE !== 'php' ) return { stdout : isOk ? text : '', stderr : isOk ? '' : text, exitCode : isOk ? 0 : 1 };

		return { stdout : text, stderr : stderr.replace( SERVER_LOG, '' ), exitCode : Number( response.headers[ EXIT_HEADER ] ?? 0 ) };
	} );

	queue = run.catch( () => {} );

	return run;
}


async function handleRotate( id : number ) : Promise<void>
{
	const t0 = performance.now();

	const rotation = queue.then( async () =>
	{
		await kernel.terminateProcess( server.pid );

		server = await startServer();
	} );

	queue = rotation.catch( () => {} );

	try
	{
		await rotation;

		const tTotal = performance.now() - t0;

		self.postMessage( { type : 'rotated', id, tCreate : tTotal, tSwap : 0, tTotal } );
	}
	catch( error )
	{
		self.postMessage( { type : 'rotated', id, tCreate : -1, tSwap : -1, tTotal : performance.now() - t0, error : describeError( error ) } );
	}
}


async function handleTokenize( id : number, code : string ) : Promise<void>
{
	const hasOpenTag = /^<\?(?:php\b|=)/.test( code );

	const source = hasOpenTag ? code : `<?php\n${code}`;

	try
	{
		const { stdout } = await request( `${TOKENIZER_URL}?${hasOpenTag ? 'keep' : 'shift'}`, undefined, encoder.encode( source ) );

		self.postMessage( { type : 'tokens', id, tokens : JSON.parse( stdout ) } );
	}
	catch
	{
		self.postMessage( { type: 'tokens', id, tokens : null } );
	}
}


function stripPhpOpen( code : string ) : string
{
	return code.replace( /^\s*<\?php\s*\n?/, '' );
}

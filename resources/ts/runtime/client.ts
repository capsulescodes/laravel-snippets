
export const ASSET_PREFIX = location.pathname.startsWith( '/laravel-snippets' ) ? '/laravel-snippets' : '';
const WORKER_URL = `${ASSET_PREFIX}/snippet-worker/index.js`;

export type Language = 'php' | 'rust' | 'go';

interface Result
{
	type : 'result';
	id : number;
	stdout : string;
	stderr : string;
	exitCode : number;
	tRun : number;
};

interface TokenReply
{
	type : 'tokens';
	id : number;
	tokens : Array<[string | null, string]> | null;
};

interface FatalReply
{
	type : 'fatal';
	stage : string;
	message : string;
	stack ? : string | null;
	name ? : string | null;
	filename ? : string | null;
	lineno ? : number | null;
	colno ? : number | null;
	error ? : WorkerError | null;
};

interface WorkerError
{
	message : string;
	stack : string | null;
	name : string | null;
}

interface ReadyReply
{
	type : 'ready';
};

interface ProgressReply
{
	type : 'progress';
	percent : number;
};

interface RotatedReply
{
	type : 'rotated';
	id : number;
	tCreate : number;
	tSwap : number;
	tTotal : number;
	error ? : WorkerError;
};

interface RotatedResult
{
	tCreate : number;
	tSwap : number;
	tTotal : number;
	error ? : RotatedReply[ 'error' ];
}



type WorkerReply = | Result | TokenReply | FatalReply | ReadyReply | ProgressReply | RotatedReply;


function describeErrorEvent( ev : Event) : string
{
	const event = ev as ErrorEvent;

	const msg = event.message || ( event.error && ( event.error.message || String( event.error ) ) );

	const where = event.filename ? ` (${event.filename}:${event.lineno ?? '?'})` : '';

	return msg ? `${msg}${where}` : 'no error message';
}


function formatFatal( data : FatalReply ) : Error
{
	const parts : string[] = [ `Snippet worker fatal (${data.stage}): ${data.message}` ];

	if( data.filename ) parts.push( `at ${data.filename}:${data.lineno ?? '?'}:${data.colno ?? '?'}` );

	if( data.error?.message && data.error.message !== data.message ) parts.push( `cause: ${data.error.message}` );

	const error = new Error( parts.join( ' — ' ) );

	if( data.stack ) error.stack = data.stack;

	return error;
}


const workers = new Map<Language, Promise<Worker>>();
const fatals = new Map<Language, Error>();
let workerProgress = 0;
const progressListeners = new Set<(percent: number) => void>();
const pending = new Map<number, (data: WorkerReply) => void>();
let nextId = 0;

function emitProgress( percent : number ) : void
{
	workerProgress = percent;

	for( const callback of progressListeners ) callback( percent );
}

function getWorker( language : Language ) : Promise<Worker>
{
	const fatal = fatals.get( language );

	if( fatal ) return Promise.reject( fatal );

	const existing = workers.get( language );

	if( existing ) return existing;

	const created = new Promise<Worker>( ( resolve, reject ) =>
	{
		const worker = new Worker( WORKER_URL, { type : 'module', name : language } );

		const fail = ( error : Error ) =>
		{
			fatals.set( language, error );

			console.error('[snippet-worker] ', error );

			reject(error);
		};

		const onReady = ( event : MessageEvent<WorkerReply> ) =>
		{
			if( event.data.type === 'fatal' )
			{
				fail( formatFatal( event.data ) );

				return;
			}

			if( event.data.type === 'progress' )
			{
				emitProgress( event.data.percent );

				return;
			}

			if( event.data.type !== 'ready' ) return;


			emitProgress( 100 );

			worker.removeEventListener( 'message', onReady );

			worker.addEventListener( 'message', ( event : MessageEvent<WorkerReply> ) =>
			{
				const type = event.data.type;

				if( type === 'fatal' )
				{
					fail( formatFatal( event.data ) );

					return;
				}

				if( type !== 'result' && type !== 'tokens' && type !== 'rotated') return;

				const callback = pending.get( event.data.id );

				if( ! callback ) return;

				pending.delete( event.data.id );

				callback( event.data );
			} );

			resolve( worker );
		};

		worker.addEventListener( 'message', onReady );

		worker.addEventListener( 'error', event => fail( new Error( `Snippet worker error : ${describeErrorEvent( event )}` ) ) );

		worker.addEventListener( 'messageerror', event => fail( new Error(`Snippet worker messageerror : ${describeErrorEvent( event )}` ) ) );
	} );

	workers.set( language, created );

	return created;
}


export function prewarmWorker( language : Language ) : void
{
	void getWorker( language ).catch( () => {} );
}


export function onWorkerProgress( callback : ( percent : number ) => void ) : () => void
{
	callback( workerProgress );

	progressListeners.add( callback );

	return () => progressListeners.delete( callback );
}


export async function run( language : Language, code : string ) : Promise<Result>
{
	const worker = await getWorker( language );

	const id = ++nextId;

	return new Promise( resolve =>
	{
		pending.set( id, data => resolve( data as Result ) );

		worker.postMessage( { id, code } );
	} );
}

export async function runTokenize( code : string) : Promise<TokenReply>
{
	const worker = await getWorker( 'php' );

	const id = ++nextId;

	return new Promise( resolve =>
	{
		pending.set( id, data => resolve( data as TokenReply ) );

		worker.postMessage( { id, code, action : 'tokenize' } );
	} );
}


export async function rotateWorker( language : Language ) : Promise<RotatedResult>
{
	const worker = await getWorker( language );

	const id = ++nextId;

	return new Promise( resolve =>
	{
		pending.set( id, data =>
		{
			const response = data as RotatedReply;

			resolve( {
				tCreate : response.tCreate,
				tSwap : response.tSwap,
				tTotal : response.tTotal,
				error : response.error,
			} );
		} );

		worker.postMessage( { id, action : 'rotate' } );
	} );
}

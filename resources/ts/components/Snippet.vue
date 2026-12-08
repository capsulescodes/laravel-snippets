<script setup lang="ts">

import { onMounted, ref } from 'vue';
import { ansiToHtml, buildHighlightedHtml, escapeHtml, getCaretLineCol, highlightOutput, setCaretLineCol } from '@/runtime/highlight';
import { onWorkerProgress, prewarmWorker, run, runTokenize, type Language } from '@/runtime/client';
import { parse } from '@/runtime/literal';


interface Code
{
	theme : string;
	style : string;
	highlighted : string;
}

interface Values
{
	parts : string[];
	literals : string[];
}

interface SnippetProps
{
	language : string;
	code ? : string;
	codes : Code[];
	preamble ? : string;
	values ? : Values;
}


const props = defineProps<SnippetProps>();

const outlineAttributes = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const copySVG = `<svg ${outlineAttributes}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const checkSVG = `<svg ${outlineAttributes}><path d="M20 6 9 17l-5-5"/></svg>`;
const playSVG = `<svg ${outlineAttributes}><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
const resetSVG = `<svg ${outlineAttributes}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
const spinnerSVG = `<svg ${outlineAttributes} class="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`;

const codeRefs = ref<HTMLElement[]>( [] );
const rootRef = ref<HTMLElement | null>( null );
const running = ref( false );
const mode = ref<'idle' | 'reset'>( 'idle' );
const status = ref( '' );
const outputHtml = ref<string | null>( null );
const copied = ref( false );

let generation = 0;
let debounceTimer : number | null = null;


function visible() : HTMLElement | undefined
{
	return codeRefs.value.find( element => element.offsetParent !== null );
}


function readSource(): string
{
	const element = visible();

	if( ! element ) return '';

	return Array.from( element.querySelectorAll<HTMLElement>( ':scope > .line' ) ).map( line =>
	{
		const clone = line.cloneNode( true ) as HTMLElement;

		clone.querySelector( '.line-number' )?.remove();

		return ( clone.textContent ?? '' ).replace( /\u00a0/g, ' ' );
	} )
	.join( '\n' );
}


function structuralPrefixEnd( source : string ) : number
{
	let i = 0;


	const openRe = /^[ \t\r\n]*<\?php[ \t\r\n]*/;

	const om = source.match( openRe );

	if( om ) i += om[ 0 ].length;


	const declRe = /^declare\s*\([^)]*\)\s*;[ \t\r\n]*/;

	const dm = source.slice( i ).match( declRe );

	if( dm ) i += dm[ 0 ].length;


	const nsRe = /^namespace\s+[\w\\]+\s*[;{][ \t\r\n]*/;

	const nm = source.slice( i ).match( nsRe );

	if( nm ) i += nm[ 0 ].length;


	const skipRe = /^(?:[ \t]*\r?\n|[ \t]*\/\/[^\n]*\n?|[ \t]*\/\*[\s\S]*?\*\/[ \t]*\r?\n?|use\s+(?:function\s+|const\s+)?[\\\w\s,{}]+?;[ \t]*\r?\n?)+/;

	const sm = source.slice( i ).match( skipRe );

	if( sm ) i += sm[ 0 ].length;


	return i;
}


function bodyStartsWithClassMember( body : string ) : boolean
{
	const firstLine = body.split( '\n' ).map( line => line.trim() ).find( line => line !== '' && ! line.startsWith( '//' ) && ! line.startsWith( '/*' ) && !line.startsWith( '*' ) );

	if( ! firstLine ) return false;

	return /^(public|protected|private|abstract|final|static|readonly)\b/.test( firstLine );
}


function bodyUsesThisAtTopLevel( body : string ) : boolean
{
	if( !/\$this\b/.test( body ) ) return false;

	if( /\bclass\s+\w+\b[^;]*\{/.test( body ) ) return false;

	const n = body.length;

	let i = 0;

	let depth = 0;

	while( i < n )
	{
		const c = body[ i ];

		if( c === '/' && body[ i + 1 ] === '/' )
		{
			while( i < n && body[ i ] !== '\n' ) i++;

			continue;
		}

		if( c === '/' && body[ i + 1 ] === '*' )
		{
			i += 2;

			while( i < n - 1 && ! ( body[ i ] === '*' && body[ i + 1 ] === '/' ) ) i++;

			i += 2;

			continue;
		}

		if( c === '#' && body[ i + 1 ] !== '[' )
		{
			while( i < n && body[ i ] !== '\n' ) i++;

			continue;
		}
		if( c === "'" )
		{
			i++;

			while( i < n )
			{
				if( body[ i ] === '\\' ) { i += 2; continue; }
				if( body[ i ] === "'" ) { i++; break; }

				i++;
			}

			continue;
		}
		if( c === '"' )
		{
			i++;

			while( i < n )
			{
				if( body[ i ] === '\\' ) { i += 2; continue; }
				if( body[ i ] === '"' ) { i++; break; }

				i++;
			}
			continue;
		}
		if( c === '{') { depth++; i++; continue; }
		if( c === '}') { depth--; i++; continue; }

		if( depth === 0 && c === '$' && body.startsWith('$this', i) && !/[A-Za-z0-9_]/.test(body[i + 5] ?? '') ) return true;

		i++;
	}

	return false;
}


function buildExecutable() : string
{
	const visible = readSource();
	const prefixEnd = structuralPrefixEnd( visible );
	const prefix = visible.slice( 0, prefixEnd );
	const body = visible.slice( prefixEnd );

	const preamble = props.preamble?.trim() ?? '';
	const useLines = preamble ? preamble + '\n' : '';

	const wrapName = '__Snippet_' + Math.random().toString( 36 ).slice( 2 );

	if( bodyStartsWithClassMember( body ) ) return prefix + useLines + 'class ' + wrapName + ' {\n' + body + '\n}\n';

	if( bodyUsesThisAtTopLevel( body ) ) return prefix + useLines + 'class ' + wrapName + ' {\npublic function __snippetRun() {\n' + body + '\n}\n}\n';

	return prefix + useLines + body;
}


function buildAddress() : string
{
	const values = props.values;

	if( ! values?.literals.length ) return props.code ?? '';

	const source = readSource().replace( /[ \t]+$/gm, '' ).trimEnd();

	const edited : unknown[] = [];

	let position = 0;

	for( const [ index, text ] of values.parts.entries() )
	{
		const part = ( index === values.literals.length ? text.trimEnd() : text ).replace( /[ \t]+\n/g, '\n' );

		if( ! source.startsWith( part, position ) ) throw new Error( 'Only the values of this block can change.' );

		position += part.length;

		if( index === values.literals.length ) break;

		const value = parse( source, position, props.language );

		if( ! value ) throw new Error( 'Only the values of this block can change.' );

		edited.push( value[ 0 ] );

		position = value[ 1 ];
	}

	if( position !== source.length ) throw new Error( 'Only the values of this block can change.' );

	const encoded = JSON.stringify( edited );

	if( encoded === JSON.stringify( values.literals.map( literal => parse( literal, 0, props.language )?.[ 0 ] ) ) ) return props.code ?? '';

	return `${props.code}?values=${Array.from( new TextEncoder().encode( encoded ), byte => byte.toString( 16 ).padStart( 2, '0' ) ).join( '' )}`;
}


async function rehighlight() : Promise<void>
{
	const gen = generation;

	const reply = await runTokenize( readSource() );

	if( gen !== generation ) return;

	if( ! reply || !Array.isArray( reply.tokens ) ) return;

	for( const element of codeRefs.value )
	{
		const caret = getCaretLineCol( element );

		element.innerHTML = buildHighlightedHtml( reply.tokens, element.dataset.theme ?? '' );

		if( caret && document.activeElement === element ) setCaretLineCol( element, caret );
	}
}


function onInput() : void
{
	generation++;

	if( mode.value === 'reset' )
	{
		mode.value = 'idle';
		status.value = '';
		outputHtml.value = null;
	}

	if( props.language !== 'php' ) return;

	if( debounceTimer !== null ) window.clearTimeout( debounceTimer );

	debounceTimer = window.setTimeout( () => void rehighlight(), 300 );
}


async function execute() : Promise<void>
{
	if( running.value ) return;

	running.value = true;

	const unsubProgress = onWorkerProgress( progress => status.value = progress < 100 ? `${progress}%` : '' );

	let signalOutput = '';
	let signalHasStderr = false;

	try
	{
		const result = await run( props.language as Language, props.language === 'php' ? buildExecutable() : buildAddress() );

		const stdoutPlain = ( result.stdout ?? '').replace( /\x1b\[[0-9;]*m/g, '' ).trim();
		const stderrPlain = ( result.stderr ?? '').replace( /\x1b\[[0-9;]*m/g, '' ).trim();

		signalHasStderr = !! result.stderr;

		signalOutput = [ stdoutPlain, stderrPlain ].filter( Boolean ).join( '\n' ) || '(no output)';

		const parts : string[] = [];

		if( result.stdout ) parts.push( props.language === 'php' ? ansiToHtml( result.stdout ) : highlightOutput( result.stdout ) );
		if( result.stderr ) parts.push( `<span class="block text-[#D32F2F] dark:text-[#ff7b72]">${escapeHtml( result.stderr )}</span>`, );

		outputHtml.value = parts.join('\n') || '(no output)';

		status.value = result.exitCode === 0 ? `${Math.round(result.tRun)} ms` : `exit ${result.exitCode} · ${Math.round(result.tRun)} ms`;
	}
	catch( error )
	{
		const msg = error instanceof Error ? error.message : error && typeof error === 'object' && 'message' in error ? String( ( error as { message : unknown } ).message ) : String( error );

		console.error( '[laravel-snippet]', error );

		outputHtml.value = `<span class="block text-[#D32F2F] dark:text-[#ff7b72]">${escapeHtml(msg)}</span>`;

		status.value = 'error';
		signalHasStderr = true;
		signalOutput = '';
	}
	finally
	{
		unsubProgress();
		running.value = false;
		mode.value = 'reset';

		rootRef.value?.dispatchEvent( new CustomEvent( 'laravel-snippet:complete', {
			bubbles : true,
			detail: { status : status.value, output : signalOutput, hasStderr : signalHasStderr }
		} ) );
	}
}


function reset() : void
{
	outputHtml.value = null;
	status.value = '';
	mode.value = 'idle';
}


async function copy() : Promise<void>
{
	try
	{
		await navigator.clipboard.writeText( readSource() );

		copied.value = true;

		window.setTimeout( () => ( copied.value = false ), 1500 );
	}
	catch
	{
	}
}


onMounted( () =>
{
	for( const number of rootRef.value?.querySelectorAll<HTMLElement>( '.line-number' ) ?? [] )
	{
		number.setAttribute( 'contenteditable', 'false' );
	}

	if( props.code === undefined ) return;

	const language = props.language as Language;

	const idle = ( window as Window & { requestIdleCallback ? : (callback : () => void, options ? : { timeout : number } ) => number } ).requestIdleCallback;

	if( typeof idle === 'function' )
	{
		idle( () => prewarmWorker( language ), { timeout : 2000 } );
	}
	else
	{
		window.setTimeout( () => prewarmWorker( language ), 200 );
	}
} );


const buttonClasses = 'size-6 bg-white p-[5px] [&>svg]:size-full text-sand-light-11 hover:bg-sand-light-3 hover:text-sand-light-12 dark:bg-sand-dark-3 dark:text-sand-dark-11 dark:hover:bg-sand-dark-5 dark:hover:text-sand-dark-12';

</script>

<template>

	<div ref="rootRef">

		<div class="article-code-block group not-prose relative mt-4 mb-0 w-full max-w-full border border-sand-light-5 bg-white font-mono text-[13px] text-sand-light-12 shadow-[6px_6px_0_var(--figure-frame-shadow)] dark:border-sand-dark-5 dark:bg-sand-dark-3 dark:text-sand-dark-12">

			<div class="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">

				<span v-if="running && status" class="laravel-snippet-status text-[11px] whitespace-nowrap text-sand-light-9 dark:text-sand-dark-9">{{ status }}</span>

				<button
					type="button"
					title="Copy code"
					aria-label="Copy code"
					class="opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
					v-bind:class="buttonClasses"
					v-on:click="copy"
					v-html="copied ? checkSVG : copySVG"
				/>

				<button
					v-if="code !== undefined"
					type="button"
					class="laravel-snippet-run"
					v-bind:class="buttonClasses"
					v-bind:title="running ? 'Running snippet' : ( mode === 'reset' ? 'Clear output' : 'Run snippet' )"
					v-bind:aria-label="running ? 'Running snippet' : ( mode === 'reset' ? 'Clear output' : 'Run snippet' )"
					v-bind:aria-busy="running"
					v-on:click="mode === 'reset' ? reset() : execute()"
					v-html="running ? spinnerSVG : ( mode === 'reset' ? resetSVG : playSVG )"
				/>

			</div>

			<div class="overflow-x-auto py-4 pr-4 pl-0 xl:pr-16 xl:pl-4 [&_code]:leading-[2] [&_pre]:!m-0 [&_pre]:!bg-transparent [&_pre]:!p-0">

				<div>

					<pre><code
						v-for="item in codes"
						v-bind:key="item.theme"
						ref="codeRefs"
						v-bind:data-theme="item.theme"
						v-bind:data-lang="language"
						v-bind:style="item.style"
						v-bind:contenteditable="( language === 'php' || values?.literals.length ) && code !== undefined ? 'plaintext-only' : 'false'"
						v-bind:spellcheck="false"
						class="torchlight focus:outline-none"
						v-on:input="onInput"
						v-html="item.highlighted"
					/></pre>

				</div>

			</div>

			<div v-if="outputHtml !== null" class="relative border-t border-sand-light-5 dark:border-sand-dark-5 dark:bg-sand-dark-2">

				<span class="laravel-snippet-status absolute top-2.5 right-4 text-[11px] whitespace-nowrap text-sand-light-9 dark:text-sand-dark-9">{{ status }}</span>

				<div class="laravel-snippet-output max-h-[32em] overflow-auto px-4 py-4 text-[13px] leading-[2] whitespace-pre" v-html="outputHtml" />

			</div>

		</div>

	</div>

</template>

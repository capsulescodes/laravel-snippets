type Token = [ string | null, string ];


const NAME_CLASS = 'text-[#6F42C1] dark:text-[#82AAFF]';
const STRING_CLASS = 'text-[#2B5581] dark:text-[#C3E88D]';
const NUMBER_CLASS = 'text-[#1976D2] dark:text-[#F78C6C]';

const ansiClasses : Record<string, string> = {
	'1;38;5;38' : NAME_CLASS,
	'1;38;5;113' : STRING_CLASS,
	'1;38;5;208' : NUMBER_CLASS,
	'38;5;38' : NAME_CLASS,
	'38;5;113' : STRING_CLASS,
	'38;5;170' : 'text-[#D32F2F] dark:text-[#C792EA]',
	'38;5;208' : NUMBER_CLASS,
	'38;5;247' : 'text-[#C2C3C5] dark:text-[#676E95]',
};

const OUTPUT_TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?|\b([A-Z]\w*)(?=\s*[{(])|\b\d{4}-\d{2}-\d{2}[T ][\d:.]+Z?|-?\b\d+(?:\.\d+)?\b|\b(?:true|false|null|nil|None)\b/g;

const themes : Record<string, Record<string, string>> = {
	'olaolu-palenight' : {
		variable : '#BEC5D4',
		string : '#C3E88D',
		number : '#F78C6C',
		comment : '#676E95',
		keyword : '#C792EA',
		function : '#82AAFF',
		arrow : '#89DDFF',
		literal : '#FF5874',
		default : '#BFC7D5',
		line : '#4c5374',
	},
	'min-light' : {
		variable : '#24292E',
		string : '#2B5581',
		number : '#1976D2',
		comment : '#C2C3C5',
		keyword : '#D32F2F',
		function : '#6F42C1',
		arrow : '#D32F2F',
		literal : '#1976D2',
		default : '#24292E',
		line : '#CCC',
	},
};

const PHP_KEYWORD_TOKENS = new Set( [
	'T_FUNCTION', 'T_RETURN', 'T_IF', 'T_ELSE', 'T_ELSEIF', 'T_FOR',
	'T_FOREACH', 'T_WHILE', 'T_DO', 'T_SWITCH', 'T_CASE', 'T_DEFAULT',
	'T_BREAK', 'T_CONTINUE', 'T_CLASS', 'T_INTERFACE', 'T_TRAIT',
	'T_EXTENDS', 'T_IMPLEMENTS', 'T_NEW', 'T_USE', 'T_NAMESPACE', 'T_TRY',
	'T_CATCH', 'T_FINALLY', 'T_THROW', 'T_ECHO', 'T_PRINT', 'T_VAR',
	'T_PUBLIC', 'T_PROTECTED', 'T_PRIVATE', 'T_STATIC', 'T_ABSTRACT',
	'T_FINAL', 'T_CONST', 'T_AS', 'T_INSTANCEOF', 'T_FN', 'T_YIELD',
	'T_REQUIRE', 'T_REQUIRE_ONCE', 'T_INCLUDE', 'T_INCLUDE_ONCE',
	'T_ARRAY', 'T_LIST', 'T_ISSET', 'T_UNSET', 'T_EMPTY', 'T_GLOBAL',
	'T_ENUM', 'T_MATCH', 'T_READONLY', 'T_CALLABLE',
] );

const PHP_ARROW_TOKENS = new Set( [
	'T_OBJECT_OPERATOR', 'T_NULLSAFE_OBJECT_OPERATOR', 'T_DOUBLE_ARROW',
	'T_PAAMAYIM_NEKUDOTAYIM', 'T_NS_SEPARATOR',
	'T_OPEN_TAG', 'T_OPEN_TAG_WITH_ECHO', 'T_CLOSE_TAG',
] );

const PHP_LITERAL_IDENTIFIERS = new Set( [
	'null', 'true', 'false', 'NULL', 'TRUE', 'FALSE',
] );

const PHP_PUNCT_OPERATORS = '=+-*/<>!.&|^~%?:';


export function escapeHtml( string : string ) : string
{
	return string.replace( /[&<>]/g, code => ( { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ code ] as string ) );
}


export function highlightOutput( text : string ) : string
{
	const out : string[] = [];

	let cursor = 0;

	for( const match of text.matchAll( OUTPUT_TOKEN ) )
	{
		const [ token, string, colon, name ] = match;

		out.push( escapeHtml( text.slice( cursor, match.index ) ) );

		cursor = match.index + token.length;

		if( colon ) { out.push( escapeHtml( token ) ); continue; }

		out.push( `<span class="${string ? STRING_CLASS : name ? NAME_CLASS : NUMBER_CLASS}">${escapeHtml( token )}</span>` );
	}

	out.push( escapeHtml( text.slice( cursor ) ) );

	return out.join( '' );
}


export function ansiToHtml( text : string ) : string
{
	const out : string[] = [];

	let cursor = 0;
	let openSpan = false;
	const regex = /\x1b\[([0-9;]*)m/g;

	let match : RegExpExecArray | null;

	while( ( match = regex.exec( text ) ) !== null )
	{
		if( match.index > cursor ) out.push( escapeHtml( text.slice( cursor, match.index ) ) );

		const code = match[1];

		if( openSpan )
		{
			out.push('</span>');

			openSpan = false;
		}

		if( code !== '' && code !== '0' && code !== '39' )
		{
			out.push( `<span class="${ansiClasses[ code ] ?? ''}">` );

			openSpan = true;
		}

		cursor = match.index + match[0].length;
	}

	if( cursor < text.length ) out.push( escapeHtml( text.slice( cursor ) ) );

	if( openSpan ) out.push( '</span>' );

	return out.join( '' );
}


function colorForToken( token : Token, next : Token | undefined, palette : Record<string, string> ) : string
{
	const [ name, text ] = token;

	if( name === 'T_VARIABLE' ) return palette.variable;
	if( name === 'T_LNUMBER' || name === 'T_DNUMBER' ) return palette.number;
	if( name === 'T_CONSTANT_ENCAPSED_STRING' ) return palette.string;
	if( name === 'T_ENCAPSED_AND_WHITESPACE' ) return palette.string;
	if( name === 'T_COMMENT' || name === 'T_DOC_COMMENT' ) return palette.comment;
	if( name && PHP_KEYWORD_TOKENS.has( name ) ) return palette.keyword;
	if( name && PHP_ARROW_TOKENS.has( name ) ) return palette.arrow;

	if( name === 'T_STRING' )
	{
		if( PHP_LITERAL_IDENTIFIERS.has( text ) ) return palette.literal;

		if( next && next[ 1 ] === '(' ) return palette.function;

		return palette.default;
	}

	if( name === null && text.length === 1 && PHP_PUNCT_OPERATORS.includes( text ) )
	{
		return palette.keyword;
	}

	return palette.default;
}


export function buildHighlightedHtml( tokens : Token[], theme : string ) : string
{
	const palette = themes[ theme ];

	const lines: string[] = [''];

	for( let i = 0; i < tokens.length; i++ )
	{
		const token = tokens[ i ];

		const color = colorForToken( token, tokens[ i + 1 ], palette );

		const segments = token[ 1 ].split( '\n' );

		for( let k = 0; k < segments.length; k++ )
		{
			if( k > 0 ) lines.push('');

			if( segments[ k ] ) lines[ lines.length - 1 ] += `<span style="color:${color};">${escapeHtml(segments[k])}</span>`;
		}
	}

	const numWidth = String( lines.length ).length;

	return lines.map( ( value, index ) =>
	{
		const num = String( index + 1 ).padStart( numWidth, ' ' );

		return `<div class="line"><span style="color:${palette.line}; text-align:right; -webkit-user-select:none; user-select:none;" class="line-number" contenteditable="false">${num}</span>${value}</div>`;
	} )
	.join('');
}


export function getCaretLineCol( root : HTMLElement ) : [ number, number ] | null
{
	const selection = window.getSelection();

	if( ! selection || ! selection.rangeCount ) return null;

	const range = selection.getRangeAt( 0 );

	if( ! root.contains( range.startContainer ) ) return null;

	const lines = Array.from( root.querySelectorAll<HTMLElement>( ':scope > .line' ) );

	for( let i = 0; i < lines.length; i++ )
	{
		if( ! lines[ i ].contains( range.startContainer ) ) continue;

		let col = 0;

		const walker = document.createTreeWalker( lines[ i ], NodeFilter.SHOW_TEXT );

		let node : Node | null;

		while( ( node = walker.nextNode() ) )
		{
			if( ( node.parentElement as HTMLElement | null )?.classList.contains( 'line-number' ) ) continue;

			if( node === range.startContainer ) return [ i, col + range.startOffset ];

			col += node.textContent?.length ?? 0;
		}

		return [ i, col ];
	}

	return null;
}


export function setCaretLineCol( root : HTMLElement, [ lineIdx, col ] : [ number, number ] ) : void
{
	const lines = root.querySelectorAll<HTMLElement>( ':scope > .line' );

	if( lines.length === 0 ) return;

	const line = lines[ Math.min( lineIdx, lines.length - 1 ) ];

	let remaining = col;

	const walker = document.createTreeWalker( line, NodeFilter.SHOW_TEXT );

	let node : Node | null;

	while( ( node = walker.nextNode() ) )
	{
		if( ( node.parentElement as HTMLElement | null )?.classList.contains( 'line-number' ) ) continue;

		const len = node.textContent?.length ?? 0;

		if( remaining <= len )
		{
			const range = document.createRange();

			range.setStart( node, remaining );

			range.collapse( true );

			const selection = window.getSelection();

			selection?.removeAllRanges();

			selection?.addRange(range);

			return;
		}

		remaining -= len;
	}

	const range = document.createRange();

	range.selectNodeContents( line );

	range.collapse( false );

	const selection = window.getSelection();

	selection?.removeAllRanges();

	selection?.addRange( range );
}

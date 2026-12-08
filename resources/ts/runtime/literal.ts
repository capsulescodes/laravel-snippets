type Parsed = [ unknown, number ] | null;

const ESCAPES : Record<string, string> = { n : '\n', r : '\r', t : '\t', 0 : '\0', '\\' : '\\', '"' : '"', "'" : "'" };


function skip( source : string, position : number ) : number
{
	while( /\s/.test( source[ position ] ?? '' ) ) position++;

	return position;
}


function quoted( source : string, position : number, quote : string ) : Parsed
{
	let text = '';

	for( let index = position + 1 ; index < source.length ; index++ )
	{
		const character = source[ index ];

		if( character === quote ) return [ text, index + 1 ];

		if( character !== '\\' ) { text += character; continue; }

		const escape = source[ ++index ];
		const code = escape === 'x' ? source.slice( index + 1, index + 3 ) : escape === 'u' ? source.slice( index + 2, source.indexOf( '}', index ) ) : null;

		if( code === null && ! ( escape in ESCAPES ) ) return null;

		text += code === null ? ESCAPES[ escape ] : String.fromCodePoint( parseInt( code, 16 ) );

		index += code === null ? 0 : escape === 'x' ? 2 : code.length + 2;
	}

	return null;
}


function sequence( source : string, position : number, close : string, entry : ( position : number ) => Parsed ) : [ unknown[], number ] | null
{
	const items : unknown[] = [];

	position = skip( source, position );

	while( source[ position ] !== close )
	{
		const item = entry( position );

		if( ! item ) return null;

		items.push( item[ 0 ] );

		position = skip( source, item[ 1 ] );

		if( source[ position ] === ',' ) position = skip( source, position + 1 );
		else if( source[ position ] !== close ) return null;
	}

	return [ items, position + 1 ];
}


function pair( source : string, position : number, language : string ) : Parsed
{
	const key = source[ position ] === '"' ? quoted( source, position, '"' ) : null;

	if( ! key || source[ skip( source, key[ 1 ] ) ] !== ':' ) return null;

	const value = parse( source, skip( source, key[ 1 ] ) + 1, language );

	return value && [ [ key[ 0 ], value[ 0 ] ], value[ 1 ] ];
}


function braces( source : string, position : number, language : string, isList : boolean ) : Parsed
{
	if( isList ) return sequence( source, position, '}', entry => parse( source, entry, language ) );

	const pairs = sequence( source, position, '}', entry => pair( source, entry, language ) );

	return pairs && [ Object.fromEntries( pairs[ 0 ] as [ string, unknown ][] ), pairs[ 1 ] ];
}


export function parse( source : string, position : number, language : string ) : Parsed
{
	position = skip( source, position );

	const rest = source.slice( position );

	const macro = rest.match( /^(?:serde_json::)?json!\(/ );

	if( macro )
	{
		const value = parse( source, position + macro[ 0 ].length, language );

		return value && source[ skip( source, value[ 1 ] ) ] === ')' ? [ value[ 0 ], skip( source, value[ 1 ] ) + 1 ] : null;
	}

	const raw = rest.match( /^r(#*)"([\s\S]*?)"\1|^`([^`]*)`/ );

	if( raw ) return [ raw[ 2 ] ?? raw[ 3 ], position + raw[ 0 ].length ];

	const composite = language === 'go' ? rest.match( /^(\[\]|map\[)(?:interface\{\}|[\w.\[\]*])*\{/ ) : null;

	if( composite ) return braces( source, position + composite[ 0 ].length, language, composite[ 1 ] === '[]' );

	const word = rest.match( /^(?:true|false|null)\b/ );

	if( word ) return [ JSON.parse( word[ 0 ] ), position + word[ 0 ].length ];

	const number = rest.match( /^-?\d[\d_]*(?:\.\d+)?/ );

	if( number ) return [ Number( number[ 0 ].replaceAll( '_', '' ) ), position + number[ 0 ].length ];

	if( source[ position ] === '"' ) return quoted( source, position, '"' );

	const character = source[ position ] === "'" ? quoted( source, position, "'" ) : null;

	if( character ) return language === 'go' ? [ ( character[ 0 ] as string ).codePointAt( 0 ), character[ 1 ] ] : character;

	if( rest.startsWith( 'vec![' ) ) return sequence( source, position + 5, ']', entry => parse( source, entry, language ) );

	if( source[ position ] === '[' ) return sequence( source, position + 1, ']', entry => parse( source, entry, language ) );

	if( source[ position ] === '(' ) return sequence( source, position + 1, ')', entry => parse( source, entry, language ) );

	if( source[ position ] !== '{' ) return null;

	return braces( source, position + 1, language, language === 'go' && ! pair( source, skip( source, position + 1 ), language ) );
}

import { expect, test } from '@playwright/test';
import { parse } from '../resources/ts/runtime/literal';


test( 'a string is read with its escape sequences', () => expect( parse( '"a \\"b\\" \\n \\u{e9} \\x41"', 0 ) ).toEqual( [ 'a "b" \n é A', 24 ] ) );

test( 'a raw string is read without escape sequences', () => expect( parse( 'r#"a "b" \\n"#', 0 ) ).toEqual( [ 'a "b" \\n', 13 ] ) );

test( 'a character is read as a string', () => expect( parse( "'a'", 0 ) ).toEqual( [ 'a', 3 ] ) );

test( 'a whole number is read with its separators', () => expect( parse( '1_000', 0 ) ).toEqual( [ 1000, 5 ] ) );

test( 'a negative decimal is read', () => expect( parse( '-0.53', 0 ) ).toEqual( [ -0.53, 5 ] ) );

test( 'a boolean is read', () => expect( parse( 'false', 0 ) ).toEqual( [ false, 5 ] ) );

test( 'a value is read from a position and after spaces', () => expect( parse( 'foo(  42)', 4 ) ).toEqual( [ 42, 8 ] ) );

test( 'a list is read with a trailing comma', () => expect( parse( '[1, 2, 3,]', 0 ) ).toEqual( [ [ 1, 2, 3 ], 10 ] ) );

test( 'an empty list is read', () => expect( parse( '[]', 0 ) ).toEqual( [ [], 2 ] ) );

test( 'a vec is read as a list', () => expect( parse( 'vec!["foo", "bar"]', 0 ) ).toEqual( [ [ 'foo', 'bar' ], 18 ] ) );

test( 'a list of tuples is read as a list of lists', () => expect( parse( '[("foo", 1), ("bar", 2)]', 0 ) ).toEqual( [ [ [ 'foo', 1 ], [ 'bar', 2 ] ], 24 ] ) );

test( 'a JSON object is read with its nested values', () => expect( parse( 'json!({ "foo": "bar", "baz": [1, 2.5], "qux": { "quux": null } })', 0 ) ).toEqual( [ { foo : 'bar', baz : [ 1, 2.5 ], qux : { quux : null } }, 65 ] ) );

test( 'a name is not a value', () => expect( parse( '[1, foo]', 0 ) ).toBeNull() );

test( 'a string without an end is not a value', () => expect( parse( '"foo', 0 ) ).toBeNull() );

test( 'an unknown escape sequence is not a value', () => expect( parse( '"\\q"', 0 ) ).toBeNull() );

test( 'a JSON object without a colon is not a value', () => expect( parse( '{ "foo" 1 }', 0 ) ).toBeNull() );

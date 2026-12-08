import { expect, test } from '@playwright/test';
import { parse } from '../resources/ts/runtime/literal';


test( 'a string is read with its escape sequences', () => expect( parse( '"a \\"b\\" \\n \\u{e9} \\x41"', 0, 'rust' ) ).toEqual( [ 'a "b" \n é A', 24 ] ) );

test( 'a raw string is read without escape sequences', () => expect( parse( 'r#"a "b" \\n"#', 0, 'rust' ) ).toEqual( [ 'a "b" \\n', 13 ] ) );

test( 'a character is read as a string', () => expect( parse( "'a'", 0, 'rust' ) ).toEqual( [ 'a', 3 ] ) );

test( 'a whole number is read with its separators', () => expect( parse( '1_000', 0, 'rust' ) ).toEqual( [ 1000, 5 ] ) );

test( 'a negative decimal is read', () => expect( parse( '-0.53', 0, 'rust' ) ).toEqual( [ -0.53, 5 ] ) );

test( 'a boolean is read', () => expect( parse( 'false', 0, 'rust' ) ).toEqual( [ false, 5 ] ) );

test( 'a value is read from a position and after spaces', () => expect( parse( 'foo(  42)', 4, 'rust' ) ).toEqual( [ 42, 8 ] ) );

test( 'a list is read with a trailing comma', () => expect( parse( '[1, 2, 3,]', 0, 'rust' ) ).toEqual( [ [ 1, 2, 3 ], 10 ] ) );

test( 'an empty list is read', () => expect( parse( '[]', 0, 'rust' ) ).toEqual( [ [], 2 ] ) );

test( 'a vec is read as a list', () => expect( parse( 'vec!["foo", "bar"]', 0, 'rust' ) ).toEqual( [ [ 'foo', 'bar' ], 18 ] ) );

test( 'a list of tuples is read as a list of lists', () => expect( parse( '[("foo", 1), ("bar", 2)]', 0, 'rust' ) ).toEqual( [ [ [ 'foo', 1 ], [ 'bar', 2 ] ], 24 ] ) );

test( 'a JSON object is read with its nested values', () => expect( parse( 'json!({ "foo": "bar", "baz": [1, 2.5], "qux": { "quux": null } })', 0, 'rust' ) ).toEqual( [ { foo : 'bar', baz : [ 1, 2.5 ], qux : { quux : null } }, 65 ] ) );

test( 'a name is not a value', () => expect( parse( '[1, foo]', 0, 'rust' ) ).toBeNull() );

test( 'a string without an end is not a value', () => expect( parse( '"foo', 0, 'rust' ) ).toBeNull() );

test( 'an unknown escape sequence is not a value', () => expect( parse( '"\\q"', 0, 'rust' ) ).toBeNull() );

test( 'a JSON object without a colon is not a value', () => expect( parse( '{ "foo" 1 }', 0, 'rust' ) ).toBeNull() );

test( 'a Go raw string is read without escape sequences', () => expect( parse( '`a "b" \\n`', 0, 'go' ) ).toEqual( [ 'a "b" \\n', 10 ] ) );

test( 'a Go character is read as a number', () => expect( parse( "'a'", 0, 'go' ) ).toEqual( [ 97, 3 ] ) );

test( 'a Go slice is read as a list', () => expect( parse( '[]int64{1, 2, 3}', 0, 'go' ) ).toEqual( [ [ 1, 2, 3 ], 16 ] ) );

test( 'a Go slice of slices is read as a list of lists', () => expect( parse( '[][]string{{"foo", "bar"}, {}}', 0, 'go' ) ).toEqual( [ [ [ 'foo', 'bar' ], [] ], 30 ] ) );

test( 'a Go map is read with its nested values', () => expect( parse( 'map[string]any{"foo": "bar", "baz": []interface{}{1, 2.5}, "qux": map[string]bool{}}', 0, 'go' ) ).toEqual( [ { foo : 'bar', baz : [ 1, 2.5 ], qux : {} }, 84 ] ) );

test( 'a Go slice of maps is read as a list of objects', () => expect( parse( '[]map[string]int{{"foo": 1}}', 0, 'go' ) ).toEqual( [ [ { foo : 1 } ], 28 ] ) );

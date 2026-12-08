import { copyFileSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zstdCompressSync } from 'node:zlib';


const ROOT = resolve( dirname( fileURLToPath( import.meta.url ) ), '../../..' );
const KANDELO = resolve( ROOT, process.env.KANDELO_PATH ?? '' );
const BUNDLE = join( ROOT, 'bundles/php' );
const OUTPUT = join( ROOT, 'binaries' );
const IMAGE = join( OUTPUT, 'php.vfs.zst' );
const KERNEL = join( OUTPUT, 'kernel.wasm' );

const CAPACITY = 768 * 1024 * 1024;
const EXCLUDES = [ /^node_modules\//, /^vendor\/aws\/aws-sdk-php\/src\/data\// ];

const PHP_PATH = '/usr/bin/php';
const INTL_PATH = '/usr/lib/php/extensions/intl.so';
const INI_PATH = '/etc/php.ini';
const OPCACHE_PATH = '/var/cache/opcache';
const INI = `extension=${INTL_PATH}\ndisplay_errors=0\nhtml_errors=0\nlog_errors=0\nopcache.enable=1\nopcache.file_cache=${OPCACHE_PATH}\nopcache.file_cache_only=1\nopcache.revalidate_freq=0\n`;


if( ! process.env.KANDELO_PATH ) throw new Error( 'KANDELO_PATH is not set' );

const { tryResolveBinary } = await import( `${KANDELO}/host/src/binary-resolver.ts` );
const { KandeloImageFs } = await import( `${KANDELO}/images/vfs/lib/kandelo-image-fs.ts` );
const { ensureDirRecursive, writeVfsBinary, writeVfsFile } = await import( `${KANDELO}/host/src/vfs/image-helpers.ts` );
const { resolvePackageRuntimeFile } = await import( `${KANDELO}/scripts/package-runtime-file.ts` );


function resolveBinary( path : string ) : string
{
	const binary = tryResolveBinary( path );

	if( ! binary ) throw new Error( `Kandelo artifact not found : ${path}` );

	return binary;
}

function bytes( path : string ) : Uint8Array
{
	return new Uint8Array( readFileSync( path ) );
}

function writeTree( fs : unknown, directory : string ) : void
{
	for( const name of readdirSync( join( BUNDLE, directory ) ) )
	{
		const path = directory ? `${directory}/${name}` : name;

		const isDirectory = statSync( join( BUNDLE, path ) ).isDirectory();

		if( EXCLUDES.some( exclude => exclude.test( isDirectory ? `${path}/` : path ) ) ) continue;

		if( ! isDirectory )
		{
			writeVfsBinary( fs, `/bundle/${path}`, bytes( join( BUNDLE, path ) ), 0o644 );

			continue;
		}

		ensureDirRecursive( fs, `/bundle/${path}` );

		writeTree( fs, path );
	}
}


const icu = resolvePackageRuntimeFile( KANDELO, 'php', 'icu.dat' );

if( ! icu ) throw new Error( 'Kandelo artifact not found : php icu.dat' );

const fs = KandeloImageFs.create();

fs.loadImage( bytes( resolveBinary( 'rootfs.kandelo-disk' ) ) );
fs.setImageCapacity( CAPACITY );

ensureDirRecursive( fs, dirname( INTL_PATH ) );
ensureDirRecursive( fs, dirname( icu.guestPath ) );
ensureDirRecursive( fs, '/bundle' );
ensureDirRecursive( fs, OPCACHE_PATH );

writeVfsBinary( fs, PHP_PATH, bytes( icu.closureHostPaths.get( 'php/php.wasm' ) ), 0o755 );
writeVfsBinary( fs, INTL_PATH, bytes( icu.closureHostPaths.get( 'php/intl.so' ) ), 0o755 );
writeVfsBinary( fs, icu.guestPath, bytes( icu.hostPath ), icu.mode );
writeVfsFile( fs, INI_PATH, INI );

writeTree( fs, '' );

const image = zstdCompressSync( await fs.saveImage() );

writeFileSync( IMAGE, image );

copyFileSync( resolveBinary( 'kernel.wasm' ), KERNEL );

console.log( `[ image ] wrote ${IMAGE} [ ${( image.byteLength / 1024 / 1024 ).toFixed( 2 )} MB ]` );

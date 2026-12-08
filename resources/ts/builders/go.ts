import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zstdCompressSync } from 'node:zlib';


const ROOT = resolve( dirname( fileURLToPath( import.meta.url ) ), '../../..' );
const KANDELO = resolve( ROOT, process.env.KANDELO_PATH ?? '' );
const BUNDLE = join( ROOT, 'bundles/go' );
const PATCHES = join( BUNDLE, 'patches' );
const TOOLCHAIN = join( ROOT, 'storage/framework/cache/kandelo-go' );
const SOURCE = join( TOOLCHAIN, 'source' );
const MODULES = join( TOOLCHAIN, 'modules' );
const OUTPUT = join( ROOT, 'binaries' );
const BINARY = join( TOOLCHAIN, 'app.wasm' );
const IMAGE = join( OUTPUT, 'go.vfs.zst' );

const EXCLUDES = [ 'patches', '.env' ];
const CAPACITY = 256 * 1024 * 1024;
const ENVIRONMENT = { ...process.env, KANDELO_GO_ROOT : join( TOOLCHAIN, 'go' ), GOPATH : join( TOOLCHAIN, 'gopath' ), GOCACHE : join( TOOLCHAIN, 'gocache' ), GOFLAGS : '-modcacherw', GOPROXY : 'off' };


if( ! process.env.KANDELO_PATH ) throw new Error( 'KANDELO_PATH is not set' );


function go( ...parameters : string[] ) : string
{
	return execFileSync( join( KANDELO, 'sdk/bin/wasm32posix-go' ), parameters, { cwd : SOURCE, env : ENVIRONMENT, encoding : 'utf8', stdio : [ 'ignore', 'pipe', 'inherit' ], maxBuffer : 64 * 1024 * 1024 } );
}


rmSync( SOURCE, { recursive : true, force : true } );
rmSync( MODULES, { recursive : true, force : true } );

for( const name of readdirSync( BUNDLE ) )
{
	if( EXCLUDES.includes( name ) ) continue;

	cpSync( join( BUNDLE, name ), join( SOURCE, name ), { recursive : true } );
}

const modules = go( 'list', '-deps', '-f', '{{with .Module}}{{.Path}} {{.Version}} {{.Dir}}{{end}}', '.' ).trim().split( '\n' ).map( line => line.split( ' ' ) );

for( const patch of readdirSync( PATCHES ) )
{
	const module = modules.find( ( [ path, version ] ) => `${path.replaceAll( '/', '-' )}-${version?.slice( 1 )}.patch` === patch );

	if( ! module ) throw new Error( `Go module not found : ${patch}` );

	const [ path, , directory ] = module;
	const patched = join( MODULES, patch.replace( /\.patch$/, '' ) );

	cpSync( directory, patched, { recursive : true } );

	execFileSync( 'patch', [ '-p1', '-s', '-d', patched, '-i', join( PATCHES, patch ) ], { stdio : 'inherit' } );

	appendFileSync( join( SOURCE, 'go.mod' ), `\nreplace ${path} => ${patched}\n` );
}

go( 'build', '-trimpath', '-o', BINARY, '.' );

const { tryResolveBinary } = await import( `${KANDELO}/host/src/binary-resolver.ts` );
const { KandeloImageFs } = await import( `${KANDELO}/images/vfs/lib/kandelo-image-fs.ts` );
const { ensureDirRecursive, writeVfsBinary } = await import( `${KANDELO}/host/src/vfs/image-helpers.ts` );

const rootfs = tryResolveBinary( 'rootfs.kandelo-disk' );

if( ! rootfs ) throw new Error( 'Kandelo artifact not found : rootfs.kandelo-disk' );

const fs = KandeloImageFs.create();

fs.loadImage( new Uint8Array( readFileSync( rootfs ) ) );
fs.setImageCapacity( CAPACITY );

ensureDirRecursive( fs, '/bundle' );

writeVfsBinary( fs, '/bundle/app', new Uint8Array( readFileSync( BINARY ) ), 0o755 );
writeVfsBinary( fs, '/bundle/.env', new Uint8Array( readFileSync( join( BUNDLE, '.env.example' ) ) ), 0o644 );

const image = zstdCompressSync( await fs.saveImage() );

writeFileSync( IMAGE, image );

rmSync( ENVIRONMENT.GOCACHE, { recursive : true, force : true } );

console.log( `[ go ] wrote ${IMAGE} [ ${( image.byteLength / 1024 / 1024 ).toFixed( 2 )} MB ]` );

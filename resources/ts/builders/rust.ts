import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zstdCompressSync } from 'node:zlib';


const ROOT = resolve( dirname( fileURLToPath( import.meta.url ) ), '../../..' );
const KANDELO = resolve( ROOT, process.env.KANDELO_PATH ?? '' );
const BUNDLE = join( ROOT, 'bundles/rust' );
const PATCHES = join( BUNDLE, 'patches' );
const DATABASE = join( BUNDLE, 'database/database.sqlite' );
const SOURCE = join( BUNDLE, 'target/kandelo/source' );
const WORK = join( BUNDLE, 'target/kandelo/work' );
const OUTPUT = join( ROOT, 'binaries' );
const BINARY = join( WORK, 'app.wasm' );
const IMAGE = join( OUTPUT, 'rust.vfs.zst' );

const TARGET = 'wasm32-unknown-kandelo-std';
const EXCLUDES = [ 'target', 'patches', '.env' ];
const CAPACITY = 256 * 1024 * 1024;
const WORKSPACE = '\nexclude = [".kandelo-rust", ".kandelo-patched-crates", ".kandelo-vendor"]\n';


if( ! process.env.KANDELO_PATH ) throw new Error( 'KANDELO_PATH is not set' );


function shell( script : string ) : void
{
	execFileSync( join( KANDELO, 'scripts/dev-shell.sh' ), [ 'bash', '-euo', 'pipefail', '-c', script ], { cwd : KANDELO, stdio : 'inherit' } );
}


shell( `cd "${BUNDLE}" && set -a && source .env.example && set +a && cargo run --ignore-rust-version -- migrate:fresh --seed --force` );

rmSync( SOURCE, { recursive : true, force : true } );
rmSync( join( WORK, 'guest-cargo-home/config.toml' ), { force : true } );

for( const name of readdirSync( BUNDLE ) )
{
	if( EXCLUDES.includes( name ) ) continue;

	cpSync( join( BUNDLE, name ), join( SOURCE, name ), { recursive : true, filter : source => source !== DATABASE } );
}

appendFileSync( join( SOURCE, 'Cargo.toml' ), WORKSPACE );

shell( `
	cd "${SOURCE}"
	source "${KANDELO}/sdk/activate.sh"
	source "${KANDELO}/scripts/package-rust-build-env.sh"
	kandelo_package_rust_build_env "${KANDELO}" "${SOURCE}" "${WORK}" "${PATCHES}"
	export CC_${TARGET.replaceAll( '-', '_' )}="$(command -v wasm32posix-cc)"
	export AR_${TARGET.replaceAll( '-', '_' )}="$(command -v wasm32posix-ar)"
	cargo build --locked --release --ignore-rust-version --target ${TARGET} --target-dir "${WORK}/target"
` );

shell( `scripts/run-wasm-fork-instrument.sh "${WORK}/target/${TARGET}/release/app.wasm" -o "${BINARY}"` );

const { tryResolveBinary } = await import( `${KANDELO}/host/src/binary-resolver.ts` );
const { KandeloImageFs } = await import( `${KANDELO}/images/vfs/lib/kandelo-image-fs.ts` );
const { ensureDirRecursive, writeVfsBinary } = await import( `${KANDELO}/host/src/vfs/image-helpers.ts` );

const rootfs = tryResolveBinary( 'rootfs.kandelo-disk' );

if( ! rootfs ) throw new Error( 'Kandelo artifact not found : rootfs.kandelo-disk' );

const fs = KandeloImageFs.create();

fs.loadImage( new Uint8Array( readFileSync( rootfs ) ) );
fs.setImageCapacity( CAPACITY );

ensureDirRecursive( fs, '/bundle/database' );
ensureDirRecursive( fs, '/bundle/resources/views' );

writeVfsBinary( fs, '/bundle/app', new Uint8Array( readFileSync( BINARY ) ), 0o755 );
writeVfsBinary( fs, '/bundle/.env', new Uint8Array( readFileSync( join( BUNDLE, '.env.example' ) ) ), 0o644 );
writeVfsBinary( fs, '/bundle/database/database.sqlite', new Uint8Array( readFileSync( DATABASE ) ), 0o644 );
writeVfsBinary( fs, '/bundle/resources/views/app.html', new Uint8Array( readFileSync( join( BUNDLE, 'resources/views/app.html' ) ) ), 0o644 );

const image = zstdCompressSync( await fs.saveImage() );

writeFileSync( IMAGE, image );

rmSync( join( BUNDLE, 'target' ), { recursive : true, force : true } );

console.log( `[ rust ] wrote ${IMAGE} [ ${( image.byteLength / 1024 / 1024 ).toFixed( 2 )} MB ]` );

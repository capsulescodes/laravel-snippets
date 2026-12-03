import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';


export default defineConfig( ( { mode } ) => ( {
	base : './',
	publicDir : false,
	resolve : {
		alias : [
			{ find : '@kandelo', replacement : resolve( loadEnv( mode, process.cwd(), 'KANDELO_' ).KANDELO_PATH ) },
			{ find : /^@kernel-wasm/, replacement : resolve( 'binaries/kernel.wasm' ) },
			{ find : /^@rootfs-vfs/, replacement : resolve( 'binaries/php.vfs.zst' ) },
			{ find : /^@image-(\w+)/, replacement : `${resolve( 'binaries' )}/$1.vfs.zst` }
		]
	},
	worker : {
		format : 'es'
	},
	build : {
		outDir : 'public/snippet-worker',
		modulePreload : false,

		rolldownOptions : {
			input : 'resources/ts/runtime/worker.ts',
			output : {
				entryFileNames : 'index.js'
			}
		}
	}
} ) );

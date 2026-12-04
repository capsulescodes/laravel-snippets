<?php

return [

	'css' => env( 'LARAVEL_DOCS_CSS_HREF', '/laravel-docs.css' ),

	'languages' => [

		'php' => [

			'label' => 'PHP',
			'version' => '13.x',
			'master' => 'Master',
			'root' => resource_path( 'markdown/php/13.x' ),
			'repository' => 'laravel/docs',
			'branch' => '13.x',
			'directory' => '',
			'api' => 'https://api.laravel.com/docs/13.x'

		],

		'rust' => [

			'label' => 'Rust',
			'version' => '0.x',
			'master' => 'Main',
			'root' => resource_path( 'markdown/rust/0.x' ),
			'repository' => 'laravel/rust-framework',
			'branch' => '0.x',
			'directory' => 'docs',
			'api' => 'https://docs.rs/laravel-rust'

		],

		'go' => [

			'label' => 'Go',
			'version' => '0.x',
			'master' => 'Main',
			'root' => resource_path( 'markdown/go/0.x' ),
			'repository' => 'laravel/go-framework',
			'branch' => '0.x',
			'directory' => 'docs',
			'api' => 'https://pkg.go.dev/go.laravel.com'

		]

	],

	'torchlight' => [

		'cache' => storage_path( 'framework/cache/torchlight' ),
		'themes' => [ 'dark' => 'olaolu-palenight', 'light' => 'min-light' ],
		'token' => env( 'TORCHLIGHT_TOKEN', 'torchlight' )

	]
];

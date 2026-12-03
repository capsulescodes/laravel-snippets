<script setup lang="ts">

import { computed, onMounted, ref } from 'vue';
import { Head } from '@inertiajs/vue3';
import Header from '@/components/Header.vue';
import Languages from '@/components/Languages.vue';
import Versions from '@/components/Versions.vue';
import { docsUrl } from '@/composables/url';


type Bucket = | 'ran-ok' | 'ran-with-stderr' | 'ran-exit-nonzero' | 'worker-error' | 'no-output' | 'never-completed';

type BucketCounts = Record<Bucket, number>;

type SortKey = 'page' | 'total' | Bucket;


interface SnippetResult
{
	page : string;
	index : number;
	bucket : Bucket;
	status : string;
	outputPreview ? : string;
}

interface PerPageRow extends BucketCounts
{
	page : string;
	total : number;
}

interface Language
{
	language : string;
	version : string;
	label : string;
}

interface ReportProps
{
	language : string;
	version : string;
	label : string;
	languages : Language[];
	available : boolean;
	totals : BucketCounts;
	perPageRows : PerPageRow[];
	buckets : Bucket[];
}

interface ReportData
{
	results : SnippetResult[];
	inputs : Record<string, string[]>;
}




const maxRows = 1000;

const LABEL_CLASS = 'font-mono text-[11px]/[normal] tracking-[0.06em] uppercase';
const FIELD_CLASS = 'h-8 border border-report-line bg-transparent px-2.5 font-mono text-xs focus:border-report-muted focus:outline-none';
const CODE_CLASS = 'm-0 max-h-90 overflow-auto border border-report-line bg-white p-4 font-mono text-[13px]/[1.7] whitespace-pre-wrap wrap-break-word dark:bg-sand-dark-2';

const bucketTextClass : Record<Bucket, string> = {
	'ran-ok' : 'text-report-ok',
	'ran-with-stderr' : 'text-report-warn',
	'ran-exit-nonzero' : 'text-report-fail',
	'worker-error' : 'text-report-fail',
	'no-output' : 'text-report-muted',
	'never-completed' : 'text-report-fail',
};

const bucketDotClass : Record<Bucket, string> = {
	'ran-ok' : 'bg-report-ok',
	'ran-with-stderr' : 'bg-report-warn',
	'ran-exit-nonzero' : 'bg-report-fail',
	'worker-error' : 'bg-report-fail',
	'no-output' : 'bg-report-muted',
	'never-completed' : 'bg-report-fail',
};




const props = defineProps<ReportProps>();


const results = ref<SnippetResult[]>( [] );
const inputs = ref<Record<string, string[]>>( {} );
const loading = ref( false );

const tab = ref<'pages' | 'snippets'>( 'pages' );
const selectedBucket = ref<'all' | Bucket>( 'all' );
const page = ref<'all' | string>( 'all' );
const text = ref( '' );
const sortKey = ref<SortKey>( 'page' );
const sortDir = ref<'asc' | 'desc'>( 'asc' );
const expanded = ref( new Set<string>() );


const total = computed( () => props.buckets.reduce( ( sum, bucket ) => sum + ( props.totals[ bucket ] ?? 0 ), 0 ) );

const visibleResults = computed(() => filteredResults.value.slice( 0, maxRows ) );

const sortedPerPage = computed( () =>
{
	const key = sortKey.value;
	const directory = sortDir.value;
	const copy = [ ...props.perPageRows ];

	copy.sort( ( a, b ) =>
	{
		const aValue = rowValue( a, key );
		const bValue = rowValue( b, key );

		const comparison = typeof aValue === 'string' && typeof bValue === 'string' ? aValue.localeCompare( bValue ) : Number( aValue ) - Number( bValue );

		return directory === 'asc' ? comparison : -comparison;
	} );

	return copy;
} );

const filteredResults = computed( () =>
{
	const lowerText = text.value.toLowerCase();

	return results.value.filter( result =>
	{
		if( selectedBucket.value !== 'all' && result.bucket !== selectedBucket.value ) return false;
		if( page.value !== 'all' && result.page !== page.value ) return false;

		if( lowerText )
		{
			const input = getInput( result.page, result.index );
			const blob = ( result.outputPreview || '' ) + ' ' + result.status + ' ' + result.page + ' ' + input;

			if( ! blob.toLowerCase().includes( lowerText ) ) return false;
		}

		return true;
	});
});




function getInput( prop : string, index : number ) : string
{
	const array = inputs.value[ prop ];

	if( ! array || index >= array.length ) return '';

	return array[ index ];
}


function stripAnsi( string : string) : string
{
	return string.replace( /\x1b\[[0-9;]*m/g, '' ).replace( /<\/?[a-z][^>]*>/gi, '' ).replace( /&[a-z]+;|&#\d+;/gi, '' );
}


function summaryLine( string ? : string ) : string
{
	if( ! string ) return '';

	const stripped = stripAnsi( string );

	for( const line of stripped.split( '\n' ) )
	{
		const trimmed = line.trim();

		if( trimmed ) return trimmed;
	}

	return '';
}


function rowValue( row : PerPageRow, key : SortKey ) : string | number
{
	return ( row as unknown as Record<string, string | number> )[ key ];
}


function setSort( key : SortKey ) : void
{
	if( sortKey.value === key )
	{
		sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
	}
	else
	{
		sortKey.value = key;

		sortDir.value = key === 'page' ? 'asc' : 'desc';
	}
}


function ariaSortFor( key : SortKey ) : 'ascending' | 'descending' | undefined
{
	if( sortKey.value !== key ) return undefined;

	return sortDir.value === 'asc' ? 'ascending' : 'descending';
}


function sortArrow( key : SortKey ) : string
{
	if( sortKey.value !== key ) return '';

	return sortDir.value === 'asc' ? '▲' : '▼';
}


function slug( name : string ) : string
{
	return name.slice( props.language.length + 1 );
}


function filter( bucket : 'all' | Bucket, name : string ) : void
{
	selectedBucket.value = bucket;
	page.value = name;
	tab.value = 'snippets';
}


function toggleRow( key : string )
{
	const next = new Set( expanded.value );

	if( next.has( key ) )
	{
		next.delete( key );
	}
	else
	{
		next.add( key );
	}

	expanded.value = next;
}


function truncate( string : string, number : number) : string
{
	return string.length > number ? string.slice( 0, number ) + '…' : string;
}


function percentage( value : number ) : string
{
	if( ! total.value ) return '0.0%';

	return ( ( value / total.value ) * 100 ).toFixed( 1 ) + '%';
}


onMounted( async () =>
{
	if( ! props.available ) return;

	loading.value = true;

	try
	{
		const response = await fetch( 'data' );

		if( ! response.ok ) throw new Error( `data: HTTP ${response.status}` );

		const data : ReportData = await response.json();

		results.value = data.results ?? [];

		inputs.value = data.inputs ?? {};
	}
	finally
	{
		loading.value = false;
	}
} );

</script>

<template>

	<Head v-bind:title="`Snippets report | Laravel ${label} ${version}`" />

	<div class="docs-page docs-page-with-tabs min-h-screen bg-white font-sans text-ink antialiased dark:bg-sand-dark-1 dark:[--color-laravel-red:var(--color-laravel-red-dark-9)]">

		<Header v-bind:language="language" v-bind:version="version" />

		<div class="sticky top-12 z-30 h-11 border-b border-rule bg-white md:top-16 dark:bg-sand-dark-1">

			<div class="flex h-full items-center gap-1.5 px-(--laravel-content-padding) sm:gap-2 lg:px-8">

				<Languages report v-bind:current="language" v-bind:languages="languages" class="max-sm:-ml-2 sm:-ml-2.5" />

				<span aria-hidden="true" class="h-4 w-px shrink-0 bg-sand-light-6 max-lg:hidden dark:bg-sand-dark-6" />

				<Versions v-bind:version="version" class="max-lg:-mr-1.5 max-lg:ml-auto" />

			</div>

		</div>

		<div class="mx-auto w-full max-w-[72rem] px-(--laravel-content-padding) pt-10 pb-24 lg:px-14 lg:pt-14">

			<section class="docs_main">

				<div class="mb-4 text-sand-light-9 dark:text-sand-dark-9" v-bind:class="LABEL_CLASS">Laravel {{ label }} {{ version }}</div>

				<h1>Snippets report</h1>

				<p v-if="! available">No sweep results yet. Run the Playwright sweep, then <code>php artisan report:merge</code>.</p>

				<template v-else>

					<p><strong>{{ percentage( totals[ 'ran-ok' ] ) }}</strong> of the {{ total.toLocaleString() }} {{ label }} snippets in {{ perPageRows.length }} pages run to completion.</p>

					<div class="flex h-1.5 gap-px" aria-hidden="true">

						<div v-for="bucket in buckets" v-bind:key="bucket" v-bind:class="bucketDotClass[ bucket ]" v-bind:style="{ width : percentage( totals[ bucket ] ) }" />

					</div>

					<div class="mt-8 grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] border-t border-l border-report-line">

						<button
							v-for="key in [ 'all', ...buckets ] as ( 'all' | Bucket )[]"
							v-bind:key="key"
							type="button"
							v-bind:aria-pressed="selectedBucket === key"
							class="border-r border-b border-report-line p-4 text-left hover:bg-report-hover"
							v-bind:class="selectedBucket === key ? 'bg-report-hover' : ''"
							v-on:click="filter( key, 'all' )"
						>

							<div class="flex items-center gap-1.5 text-report-muted" v-bind:class="LABEL_CLASS">

								<span class="size-1.5 shrink-0" v-bind:class="key === 'all' ? 'bg-laravel-red' : bucketDotClass[ key ]" />

								<span class="truncate">{{ key === 'all' ? 'total' : key }}</span>

							</div>

							<div class="mt-3 text-2xl/none font-medium tracking-[-0.02em] tabular-nums">{{ ( key === 'all' ? total : totals[ key ] ).toLocaleString() }}</div>

							<div class="mt-2 font-mono text-[11px]/[normal] text-report-muted">{{ key === 'all' ? `${perPageRows.length} pages` : percentage( totals[ key ] ) }}</div>

						</button>

					</div>

					<h2 id="snippets" class="flex gap-6">

						<button
							v-for="name in [ 'pages', 'snippets' ] as const"
							v-bind:key="name"
							type="button"
							v-bind:aria-pressed="tab === name"
							class="capitalize"
							v-bind:class="tab === name ? '' : 'text-report-muted hover:text-report-soft'"
							v-on:click="tab = name"
						>

							{{ name }}

						</button>

					</h2>

					<div v-if="tab === 'pages'" class="overflow-x-auto">

						<table class="!my-0">

							<thead>

								<tr>

									<th
										v-for="key in [ 'page', ...buckets, 'total' ] as SortKey[]"
										v-bind:key="key"
										v-bind:aria-sort="ariaSortFor( key )"
										class="cursor-pointer whitespace-nowrap select-none hover:text-report-soft"
										v-bind:class="key === 'page' ? '' : '!text-right'"
										v-on:click="setSort( key )"
									>

										{{ key }} {{ sortArrow( key ) }}

									</th>

								</tr>

							</thead>

							<tbody>

								<tr v-for="row in sortedPerPage" v-bind:key="row.page" class="hover:bg-report-hover">

									<td>

										<a href="#snippets" class="font-medium" v-on:click.prevent="filter( 'all', row.page )">{{ slug( row.page ) }}</a>

									</td>

									<td v-for="bucket in buckets" v-bind:key="bucket" class="!text-right tabular-nums" v-bind:class="row[ bucket ] ? bucketTextClass[ bucket ] : 'text-report-line'">{{ row[ bucket ] }}</td>

									<td class="!text-right font-medium tabular-nums">{{ row.total }}</td>

								</tr>

							</tbody>

						</table>

					</div>

					<template v-else>

						<div class="flex flex-wrap gap-2">

							<select v-model="selectedBucket" aria-label="Bucket" v-bind:class="FIELD_CLASS">

								<option value="all">All buckets</option>

								<option v-for="bucket in buckets" v-bind:key="bucket" v-bind:value="bucket">{{ bucket }}</option>

							</select>

							<select v-model="page" aria-label="Page" v-bind:class="FIELD_CLASS">

								<option value="all">All pages</option>

								<option v-for="row in perPageRows" v-bind:key="row.page" v-bind:value="row.page">{{ slug( row.page ) }}</option>

							</select>

							<input v-model="text" type="search" placeholder="Search the code and the output" aria-label="Search" class="min-w-55 flex-1" v-bind:class="FIELD_CLASS" />

						</div>

						<div class="mt-4 text-report-muted" v-bind:class="LABEL_CLASS">

							<template v-if="loading">Loading the snippet results</template>

							<template v-else>{{ filteredResults.length.toLocaleString() }} of {{ total.toLocaleString() }} snippets</template>

						</div>

						<div class="overflow-x-auto">

							<table class="!mt-2 !mb-0">

								<thead>

									<tr>

										<th class="w-6" />
										<th>Page</th>
										<th class="!text-right">#</th>
										<th>Bucket</th>
										<th>Status</th>
										<th>Output</th>

									</tr>

								</thead>

								<tbody>

									<template v-for="result in visibleResults" v-bind:key="`${result.page}-${result.index}`">

										<tr
											class="cursor-pointer"
											v-bind:class="expanded.has( `${result.page}-${result.index}` ) ? '!border-b-0 bg-report-hover' : 'hover:bg-report-hover'"
											v-on:click="toggleRow( `${result.page}-${result.index}` )"
										>

											<td class="w-6 !pl-2">

												<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="size-3.5 translate-y-0.5 text-report-muted transition-transform duration-150 ease-out" v-bind:class="expanded.has( `${result.page}-${result.index}` ) ? 'rotate-90' : ''">

													<path d="M6.66666 10.6663L9.33333 7.99967L6.66666 5.33301" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" />

												</svg>

											</td>

											<td class="font-medium whitespace-nowrap">{{ slug( result.page ) }}</td>
											<td class="!text-right tabular-nums text-report-muted">{{ result.index }}</td>

											<td class="whitespace-nowrap">

												<span class="inline-flex items-center gap-1.5" v-bind:class="[ LABEL_CLASS, bucketTextClass[ result.bucket ] ]">

													<span class="size-1.5 shrink-0" v-bind:class="bucketDotClass[ result.bucket ]" />

													{{ result.bucket }}

												</span>

											</td>

											<td class="whitespace-nowrap text-report-soft tabular-nums">{{ result.status || 'empty' }}</td>
											<td class="max-w-100 truncate font-mono text-xs text-report-muted">{{ truncate( summaryLine( result.outputPreview ), 100 ) || 'no output' }}</td>

										</tr>

										<tr v-if="expanded.has( `${result.page}-${result.index}` )" class="bg-report-hover">

											<td colspan="6" class="!px-4 !pt-0 !pb-5">

												<div class="mb-1.5 text-report-muted" v-bind:class="LABEL_CLASS">Code</div>

												<pre v-bind:class="CODE_CLASS">{{ getInput( result.page, result.index ) || '(no source)' }}</pre>

												<div class="mt-4 mb-1.5 text-report-muted" v-bind:class="LABEL_CLASS">Output</div>

												<pre v-bind:class="CODE_CLASS">{{ result.outputPreview || '(no output)' }}</pre>

												<a v-bind:href="docsUrl( language, version, slug( result.page ) )" class="mt-4 inline-block text-sm font-medium">Open the {{ slug( result.page ) }} page</a>

											</td>

										</tr>

									</template>

									<tr v-if="filteredResults.length > maxRows">

										<td colspan="6" class="!text-center text-report-muted">The table shows the first {{ maxRows.toLocaleString() }} rows. Use the filters to see the others.</td>

									</tr>

								</tbody>

							</table>

						</div>

					</template>

				</template>

			</section>

		</div>

	</div>

</template>

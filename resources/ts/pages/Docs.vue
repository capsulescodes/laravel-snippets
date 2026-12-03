<script setup lang="ts">

import { computed, createApp, h, onBeforeUnmount, onMounted, ref, watch, type App } from 'vue';
import { Head } from '@inertiajs/vue3';
import Header from '@/components/Header.vue';
import Left from '@/components/Left.vue';
import Menu from '@/components/Menu.vue';
import Right from '@/components/Right.vue';
import Snippet from '@/components/Snippet.vue';


interface DocsProps
{
	title : string;
	slug : string;
	language : string;
	version : string;
	api : string;
	languages : Language[];
	body : string;
	markdown : string;
	snippets : Record<string, SnippetData>;
	sections : Section[];
}

interface SnippetData
{
	language : string;
	code ? : string;
	codes : { theme : string; style : string; highlighted : string; }[];
	preamble ? : string;
}

interface Language
{
	language : string;
	version : string;
	label : string;
}

interface Section
{
	title : string;
	links : Link[];
}

interface Link
{
	slug : string;
	label : string;
}


let mounted : App[] = [];


function hydrate()
{
	teardown();

	const root = bodyRef.value;

	if( ! root ) return;

	const placeholders = root.querySelectorAll<HTMLDivElement>( '[data-snippet-id]' );

	placeholders.forEach( element =>
	{
		const id = element.dataset.snippetId;

		if( ! id ) return;

		const snippet = props.snippets[ id ];

		if( ! snippet ) return;

		const app = createApp( { render : () => h( Snippet, snippet ) } );

		app.mount( element );

		mounted.push( app );
	});
}


function teardown()
{
	mounted.forEach( app => app.unmount() );

	mounted = [];
}


function selectTab( event : MouseEvent ) : void
{
	const tab = ( event.target as HTMLElement ).closest<HTMLElement>( '.tabbed-code-nav-button' )?.dataset.tab;

	if( ! tab ) return;

	for( const group of bodyRef.value?.querySelectorAll( '.tabbed-code' ) ?? [] )
	{
		const elements = [ ...group.querySelectorAll<HTMLElement>( '[data-tab]' ) ];

		if( ! elements.some( element => element.dataset.tab === tab ) ) continue;

		elements.forEach( element => element.classList.toggle( 'active', element.dataset.tab === tab ) );
	}
}




const props = defineProps<DocsProps>();


const bodyRef = ref<HTMLDivElement | null>( null );

const label = computed( () => props.languages.find( docs => docs.language === props.language )?.label ?? '' );

const section = computed( () => props.sections.find( section => section.links.some( link => link.slug === props.slug ) )?.title );


watch( () => [ props.body, props.snippets ], hydrate, { deep : false } );


onMounted( hydrate );

onBeforeUnmount( teardown );

</script>

<template>

	<Head v-bind:title="`${title} | Laravel ${label} ${version}`" />

	<div class="docs-page docs-page-with-tabs bg-white font-sans text-ink antialiased dark:bg-sand-dark-1 dark:[--color-laravel-red:var(--color-laravel-red-dark-9)]">

		<a id="skip-to-content-link" href="#main-content" class="absolute top-3 left-3 z-50 bg-sand-light-3 px-4 py-2 text-sand-light-12 dark:bg-sand-dark-3 dark:text-sand-dark-12">Skip to content</a>

		<Header v-bind:language="language" v-bind:version="version" v-bind:label="label" v-bind:sections="sections" />

		<Menu v-bind:current="slug" v-bind:language="language" v-bind:version="version" v-bind:api="api" v-bind:languages="languages" v-bind:sections="sections" />

		<div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[16.5rem_minmax(0,1fr)_16.5rem] 2xl:grid-cols-[18rem_minmax(0,1fr)_18rem]">

			<Left v-bind:current="slug" v-bind:language="language" v-bind:version="version" v-bind:api="api" v-bind:sections="sections" />

			<div id="docsScreen" class="min-w-0 px-(--laravel-content-padding) pt-10 pb-24 lg:px-14 lg:pt-14">

				<div class="mx-auto w-full max-w-[46rem]">

					<section class="docs_main">

						<div v-if="section" class="mb-4 font-mono text-[11px]/[normal] tracking-[0.06em] text-sand-light-9 uppercase dark:text-sand-dark-9">{{ section }}</div>

						<div ref="bodyRef" id="main-content" class="contains-code-blocks" v-html="body" v-on:click="selectTab" />

					</section>

				</div>

			</div>

			<Right v-bind:body="body" v-bind:markdown="markdown" />

		</div>

	</div>

</template>

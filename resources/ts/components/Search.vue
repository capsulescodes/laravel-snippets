<script setup lang="ts">

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { searching } from '@/composables/search';
import { docsUrl } from '@/composables/url';


interface Link
{
	slug : string;
	label : string;
}

interface Section
{
	title : string;
	links : Link[];
}

interface SearchProps
{
	label : string;
	language : string;
	version : string;
	sections : Section[];
}

interface Result
{
	href : string;
	before : string;
	match : string;
	after : string;
	section : string;
}


const props = defineProps<SearchProps>();


const dialogRef = ref<HTMLDialogElement | null>( null );
const query = ref( '' );
const selected = ref( 0 );

const results = computed<Result[]>( () =>
{
	const needle = query.value.trim().toLowerCase();

	if( needle === '' ) return [];

	return props.sections.flatMap( section => section.links.flatMap( link =>
	{
		const index = link.label.toLowerCase().indexOf( needle );

		if( index === -1 ) return [];

		return [ {
			href : docsUrl( props.language, props.version, link.slug ),
			before : link.label.slice( 0, index ),
			match : link.label.slice( index, index + needle.length ),
			after : link.label.slice( index + needle.length ),
			section : section.title
		} ];
	} ) );
} );


function onKeydown( event : KeyboardEvent ) : void
{
	if( event.key !== 'k' || ! ( event.metaKey || event.ctrlKey ) ) return;

	event.preventDefault();

	searching.value = ! searching.value;
}


function move( step : number ) : void
{
	if( results.value.length === 0 ) return;

	selected.value = ( selected.value + step + results.value.length ) % results.value.length;
}


function visit() : void
{
	const result = results.value[ selected.value ];

	if( result ) location.href = result.href;
}


watch( searching, value =>
{
	if( ! value ) return dialogRef.value?.close();

	query.value = '';

	dialogRef.value?.showModal();
} );

watch( query, () => selected.value = 0 );


onMounted( () => window.addEventListener( 'keydown', onKeydown ) );

onBeforeUnmount( () => window.removeEventListener( 'keydown', onKeydown ) );

</script>

<template>

	<dialog
		ref="dialogRef"
		v-bind:aria-label="`Search the Laravel ${label} docs`"
		class="mx-auto mt-[12vh] w-[min(40rem,calc(100%-2rem))] border border-sand-light-6 bg-white p-0 font-sans text-sand-light-12 backdrop:bg-sand-light-12/30 dark:border-sand-dark-6 dark:bg-sand-dark-1 dark:text-sand-dark-12 dark:backdrop:bg-black/60"
		v-on:close="searching = false"
		v-on:click.self="searching = false"
	>

		<div class="flex h-12 items-center gap-2.5 border-b border-sand-light-6 px-4 dark:border-sand-dark-6">

			<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="size-4.5 shrink-0 text-sand-light-10 dark:text-sand-dark-10">

				<path d="M19 19L15.6629 15.6629M15.6629 15.6629C16.7932 14.5325 17.4923 12.971 17.4923 11.2462C17.4923 7.7965 14.6958 5 11.2462 5C7.7965 5 5 7.7965 5 11.2462C5 14.6958 7.7965 17.4923 11.2462 17.4923C12.971 17.4923 14.5325 16.7932 15.6629 15.6629Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" />

			</svg>

			<input
				v-model="query"
				type="search"
				role="combobox"
				v-bind:placeholder="`Search the Laravel ${label} docs`"
				class="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 tracking-[-0.01em] placeholder:text-sand-light-9 focus:ring-0 focus-visible:outline-hidden dark:placeholder:text-sand-dark-9 [&::-webkit-search-cancel-button]:hidden"
				v-on:keydown.down.prevent="move( 1 )"
				v-on:keydown.up.prevent="move( -1 )"
				v-on:keydown.enter.prevent="visit"
			>

			<kbd class="shrink-0 font-mono text-[11px]/none text-sand-light-9 dark:text-sand-dark-9">ESC</kbd>

		</div>

		<ul v-if="results.length" role="listbox" class="max-h-[min(28rem,60vh)] overflow-y-auto p-2">

			<li v-for="( result, index ) in results" v-bind:key="result.href" role="option" v-bind:aria-selected="index === selected">

				<a v-bind:href="result.href" class="flex flex-col gap-0.5 px-3 py-2 focus-inset" v-bind:class="{ 'bg-sand-light-2 dark:bg-sand-dark-3' : index === selected }" v-on:mouseenter="selected = index">

					<span class="flex flex-col text-sm/5 tracking-[-0.01em] sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">

						<span class="truncate">{{ result.before }}<mark class="bg-transparent font-medium text-sand-light-12 dark:text-sand-dark-12">{{ result.match }}</mark>{{ result.after }}</span>

						<span class="shrink-0 truncate text-xs text-sand-light-10 sm:max-w-[45%] dark:text-sand-dark-10">{{ result.section }}</span>

					</span>

				</a>

			</li>

		</ul>

		<p v-else class="px-5 py-8 text-center text-sm text-sand-light-10 dark:text-sand-dark-10">{{ query.trim() === '' ? `Search pages in the Laravel ${label} docs.` : `No results for "${query.trim()}".` }}</p>

	</dialog>

</template>

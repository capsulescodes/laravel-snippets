<script setup lang="ts">

import { ref } from 'vue';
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

interface NavigationProps
{
	current : string;
	language : string;
	version : string;
	api : string;
	sections : Section[];
}


const props = defineProps<NavigationProps>();


const opened = ref( new Set( props.sections.filter( section => section.links.some( link => link.slug === props.current ) ).map( section => section.title ) ) );


function toggle( title : string ) : void
{
	const next = new Set( opened.value );

	if( ! next.delete( title ) ) next.add( title );

	opened.value = next;
}


const HEADING_CLASS = '-mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-2 px-2 py-1.5 text-left text-sm/5 font-medium tracking-[-0.01em] text-ink hover:bg-sand-light-2 dark:hover:bg-sand-dark-3';

</script>

<template>

	<div class="docs_sidebar">

		<ul role="list" class="flex flex-col gap-0.5">

			<li v-for="section in sections" v-bind:key="section.title" v-bind:class="{ 'sub--on' : opened.has( section.title ) }">

				<h2>

					<button type="button" v-bind:aria-expanded="opened.has( section.title )" v-bind:class="HEADING_CLASS" v-on:click="toggle( section.title )">

						{{ section.title }}

						<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="size-3.5 shrink-0 text-sand-light-9 transition-transform duration-150 ease-out dark:text-sand-dark-9" v-bind:class="{ 'rotate-90' : opened.has( section.title ) }">

							<path d="M6.66666 10.6663L9.33333 7.99967L6.66666 5.33301" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" />

						</svg>

					</button>

				</h2>

				<ul role="list" v-bind:hidden="! opened.has( section.title )" class="mt-1 mb-3 ml-px flex flex-col border-l border-sand-light-6 dark:border-sand-dark-6">

					<li v-for="link in section.links" v-bind:key="link.slug" v-bind:class="{ active : link.slug === current }">

						<a
							v-bind:href="docsUrl( language, version, link.slug )"
							v-bind:aria-current="link.slug === current ? 'page' : undefined"
							class="relative -ml-px block border-l py-1 pr-2 pl-3.5 text-sm/5 tracking-[-0.01em]"
							v-bind:class="link.slug === current ? 'border-laravel-red text-laravel-red' : 'border-transparent text-sand-light-11 hover:border-sand-light-9 hover:text-sand-light-12 dark:text-sand-dark-11 dark:hover:border-sand-dark-9 dark:hover:text-sand-dark-12'"
						>{{ link.label }}</a>

					</li>

				</ul>

			</li>

		</ul>

		<ul role="list" class="mt-4 flex flex-col gap-0.5 border-t border-sand-light-6 pt-4 dark:border-sand-dark-6">

			<li>

				<h2>

					<a v-bind:href="api" v-bind:class="HEADING_CLASS">API Documentation</a>

				</h2>

			</li>

		</ul>

	</div>

</template>

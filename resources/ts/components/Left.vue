<script setup lang="ts">

import Navigation from '@/components/Navigation.vue';
import { searching } from '@/composables/search';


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

interface LeftProps
{
	current : string;
	language : string;
	version : string;
	api : string;
	sections : Section[];
}


defineProps<LeftProps>();

</script>

<template>

	<aside class="sticky top-(--docs-header) flex h-[calc(100dvh-var(--docs-header))] flex-col border-r border-rule max-lg:hidden">

		<div class="mx-8 flex shrink-0 flex-col gap-2 border-b border-sand-light-6 pt-6 pb-6 dark:border-sand-dark-6">

			<button type="button" aria-label="Search the docs" aria-haspopup="dialog" class="relative flex h-8 w-full shrink-0 items-center gap-2 border border-rule px-2.5 text-left text-sand-light-11 hover:bg-sand-light-2 hover:text-sand-light-12 dark:text-sand-dark-11 dark:hover:bg-sand-dark-3 dark:hover:text-sand-dark-12" v-on:click="searching = true">

				<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="size-4.5 shrink-0">

					<path d="M19 19L15.6629 15.6629M15.6629 15.6629C16.7932 14.5325 17.4923 12.971 17.4923 11.2462C17.4923 7.7965 14.6958 5 11.2462 5C7.7965 5 5 7.7965 5 11.2462C5 14.6958 7.7965 17.4923 11.2462 17.4923C12.971 17.4923 14.5325 16.7932 15.6629 15.6629Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" />

				</svg>

				<span class="truncate text-sm/5 tracking-[-0.01em] whitespace-nowrap">Search</span>

				<kbd class="ml-auto flex shrink-0 items-center gap-0.5 text-sand-light-9 dark:text-sand-dark-9">

					<span class="font-sans text-base/none">⌘</span>

					<span class="font-mono text-[13px]/none">K</span>

				</kbd>

			</button>

		</div>

		<nav id="indexed-nav" aria-label="Documentation" class="clean-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-8 pt-6 pb-16">

			<Navigation v-bind:current="current" v-bind:language="language" v-bind:version="version" v-bind:api="api" v-bind:sections="sections" />

		</nav>

	</aside>

</template>

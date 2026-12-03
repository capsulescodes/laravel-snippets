<script setup lang="ts">

import { ref } from 'vue';
import Languages from '@/components/Languages.vue';
import Navigation from '@/components/Navigation.vue';
import Versions from '@/components/Versions.vue';


interface Language
{
	language : string;
	version : string;
	label : string;
}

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

interface MenuProps
{
	current : string;
	language : string;
	version : string;
	api : string;
	languages : Language[];
	sections : Section[];
}


defineProps<MenuProps>();


const opened = ref( false );

</script>

<template>

	<div class="sticky top-12 z-30 h-11 border-b border-rule bg-white md:top-16 dark:bg-sand-dark-1">

		<div class="flex h-full items-center gap-1.5 px-(--laravel-content-padding) sm:gap-2 lg:px-8">

			<button type="button" v-bind:aria-expanded="opened" class="-ml-2 flex h-8 shrink-0 items-center gap-1.5 px-2 text-sm/5 font-medium tracking-[-0.01em] text-ink hover:bg-sand-light-2 lg:hidden dark:hover:bg-sand-dark-3" v-on:click="opened = ! opened">

				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" class="size-4.5">

					<path stroke-linecap="round" stroke-linejoin="round" v-bind:d="opened ? 'M6 18 18 6M6 6l12 12' : 'M3.75 9h16.5m-16.5 6.75h16.5'" />

				</svg>

				Menu

			</button>

			<span aria-hidden="true" class="h-4 w-px shrink-0 bg-sand-light-6 lg:hidden dark:bg-sand-dark-6" />

			<Languages v-bind:current="language" v-bind:languages="languages" class="lg:-ml-2.5" />

			<span aria-hidden="true" class="h-4 w-px shrink-0 bg-sand-light-6 max-lg:hidden dark:bg-sand-dark-6" />

			<Versions v-bind:version="version" class="max-lg:-mr-1.5 max-lg:ml-auto" />

		</div>

		<div v-if="opened" class="absolute inset-x-0 top-[calc(100%+1px)] h-[calc(100dvh-var(--docs-header))] overflow-y-auto overscroll-contain bg-white px-(--laravel-content-padding) pt-6 pb-16 lg:hidden dark:bg-sand-dark-1">

			<Navigation v-bind:current="current" v-bind:language="language" v-bind:version="version" v-bind:api="api" v-bind:sections="sections" />

		</div>

	</div>

</template>

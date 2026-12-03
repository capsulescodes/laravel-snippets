<script setup lang="ts">

import Logotype from '@/components/Logotype.vue';
import Search from '@/components/Search.vue';
import Toggle from '@/components/Toggle.vue';
import { searching } from '@/composables/search';
import { docsUrl, homeUrl } from '@/composables/url';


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

interface HeaderProps
{
	language ? : string;
	version ? : string;
	label ? : string;
	sections ? : Section[];
}


const props = defineProps<HeaderProps>();


const docs = props.language && props.version ? docsUrl( props.language, props.version, 'installation' ) : homeUrl();


const ITEM_CLASS = 'px-2 py-1.5 text-sm/5 font-medium tracking-[-0.01em] focus-inset hover:text-shade-light-12 dark:hover:text-shade-dark-12';

</script>

<template>

	<header class="sticky top-0 z-50 h-12 border-b border-rule bg-surface font-sans md:h-16 max-lg:bg-surface">

		<nav aria-label="Main" class="flex h-full items-center">

			<div class="flex h-full min-w-0 flex-1 items-center gap-4 px-(--laravel-content-padding) sm:gap-6 lg:px-8">

				<Logotype class="-m-1 shrink-0 p-1 max-md:[&_svg]:size-4.5" />

				<a v-bind:href="docs" aria-current="page" class="flex shrink-0 text-shade-light-12 max-nav:hidden dark:text-shade-dark-12" v-bind:class="ITEM_CLASS">Laravel Snippets</a>

				<div class="ml-auto flex shrink-0 items-center gap-2">

					<template v-if="language && version && label && sections">

						<button type="button" aria-label="Search the docs" aria-haspopup="dialog" class="relative flex h-8 w-8 shrink-0 items-center justify-center gap-2 border-0 border-rule text-left text-sand-light-11 hover:bg-sand-light-2 hover:text-sand-light-12 lg:hidden dark:text-sand-dark-11 dark:hover:bg-sand-dark-3 dark:hover:text-sand-dark-12" v-on:click="searching = true">

							<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="size-5 shrink-0">

								<path d="M19 19L15.6629 15.6629M15.6629 15.6629C16.7932 14.5325 17.4923 12.971 17.4923 11.2462C17.4923 7.7965 14.6958 5 11.2462 5C7.7965 5 5 7.7965 5 11.2462C5 14.6958 7.7965 17.4923 11.2462 17.4923C12.971 17.4923 14.5325 16.7932 15.6629 15.6629Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" />

							</svg>

						</button>

						<Search v-bind:label="label" v-bind:language="language" v-bind:version="version" v-bind:sections="sections" />

					</template>

					<Toggle />

				</div>

			</div>

		</nav>

	</header>

</template>

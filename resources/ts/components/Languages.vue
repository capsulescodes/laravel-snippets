<script setup lang="ts">

import { docsUrl, reportUrl } from '@/composables/url';


interface Language
{
	language : string;
	version : string;
	label : string;
}

interface LanguagesProps
{
	current : string;
	languages : Language[];
	report ? : boolean;
}


defineProps<LanguagesProps>();

</script>

<template>

	<nav aria-label="Documentation language" class="flex shrink-0 items-stretch self-stretch">

		<a
			v-for="docs in languages"
			v-bind:key="docs.language"
			v-bind:href="report ? reportUrl( docs.language ) : docsUrl( docs.language, docs.version, 'installation' )"
			v-bind:aria-current="docs.language === current ? 'page' : undefined"
			class="relative flex items-center px-2 text-sm/5 font-medium tracking-[-0.01em] focus-inset sm:px-2.5"
			v-bind:class="docs.language === current ? 'text-ink' : 'text-sand-light-11 hover:text-sand-light-12 dark:text-sand-dark-11 dark:hover:text-sand-dark-12'"
		>

			{{ docs.label }}

			<span v-if="docs.language === current" aria-hidden="true" class="absolute inset-x-2 -bottom-px h-0.5 bg-laravel-red sm:inset-x-2.5" />

		</a>

	</nav>

</template>

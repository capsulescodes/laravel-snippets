<script setup lang="ts">

interface VersionsProps
{
	version : string;
	master : string;
}


defineProps<VersionsProps>();

</script>

<template>

	<div class="relative flex shrink-0 items-center">

		<select aria-label="Documentation version" v-bind:style="{ minWidth : `calc(round(up, ${Math.max( version.length, master.length )}ch, 1px) + 2rem)` }" class="h-8 w-full appearance-none border-0 border-rule bg-transparent bg-none py-0 pr-6 pl-2 font-mono text-xs text-sand-light-12 hover:bg-sand-light-2 hover:text-sand-light-12 focus:shadow-none focus:ring-0 focus-visible:[outline:auto_1px] focus-visible:outline-offset-0 focus-visible:outline-laravel-red dark:text-sand-dark-12 dark:hover:bg-sand-dark-3 dark:hover:text-sand-dark-12">

			<option selected>{{ version }}</option>

		</select>

		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="pointer-events-none absolute right-1.5 size-3.5 rotate-90 text-sand-light-10 dark:text-sand-dark-10">

			<path d="M6.66666 10.6663L9.33333 7.99967L6.66666 5.33301" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" />

		</svg>

	</div>

</template>

<script setup lang="ts">

import { computed, ref } from 'vue';


interface RightProps
{
	body : string;
	markdown : string | null;
}

interface Child
{
	id : string;
	text : string;
}

interface Entry extends Child
{
	children : Child[];
}


const props = defineProps<RightProps>();

const entries = computed<Entry[]>( () =>
{
	if( typeof DOMParser === 'undefined' ) return [];

	const doc = new DOMParser().parseFromString( props.body, 'text/html' );

	const child = ( anchor : HTMLAnchorElement ) : Child => ( { id : anchor.hash.slice( 1 ), text : anchor.textContent?.trim() ?? '' } );

	return [ ...doc.body.querySelectorAll<HTMLAnchorElement>( 'h1 + ul > li > a' ) ].map( anchor => ( {
		...child( anchor ),
		children : [ ...anchor.parentElement!.querySelectorAll<HTMLAnchorElement>( ':scope ul a' ) ].map( child )
	} ) );
} );

const LINK_CLASS = '-ml-px block border-l border-transparent py-1 pr-2 text-[13px]/5 tracking-[-0.01em] text-sand-light-11 hover:border-sand-light-9 hover:text-sand-light-12 dark:text-sand-dark-11 dark:hover:border-sand-dark-9 dark:hover:text-sand-dark-12';


const copied = ref( false );

let copyTimeout : number | undefined;


function copy() : void
{
	if( props.markdown === null ) return;

	navigator.clipboard.writeText( props.markdown );

	copied.value = true;

	window.clearTimeout( copyTimeout );

	copyTimeout = window.setTimeout( () => copied.value = false, 3000 );
}

</script>

<template>

	<aside class="max-xl:hidden">

		<div class="clean-scrollbar sticky top-(--docs-header) max-h-[calc(100dvh-var(--docs-header))] overflow-y-auto overscroll-contain px-8 pt-14 pb-16">

			<div class="flex flex-col gap-10">

				<div v-if="markdown !== null" class="flex flex-col items-start gap-4 text-xs">

					<button class="group inline-flex items-center gap-2 text-xs font-medium text-sand-light-11 not-disabled:hover:text-sand-light-12 dark:text-sand-dark-11 dark:not-disabled:hover:text-sand-dark-12" v-on:click="copy">

						<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" class="inline-block size-4 text-sand-light-9 group-not-disabled:group-hover:text-sand-light-12 dark:text-sand-dark-11 dark:group-not-disabled:group-hover:text-sand-dark-12">

							<path d="M5.83301 5.83325V1.83325H14.1663V10.1666H10.1663" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" />

							<path d="M1.83301 5.83325H10.1663V14.1666H1.83301V5.83325Z" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" />

						</svg>

						<span>{{ copied ? 'Copied' : 'Copy as markdown' }}</span>

					</button>

				</div>

				<nav v-if="entries.length" aria-labelledby="on-this-page-label" class="flex flex-col gap-3">

					<p id="on-this-page-label" class="font-mono text-[11px]/[normal] tracking-[0.06em] text-sand-light-9 uppercase dark:text-sand-dark-9">On this page</p>

					<ul role="list" id="on-this-page-content" class="flex flex-col border-l border-sand-light-6 dark:border-sand-dark-6">

						<li v-for="entry in entries" v-bind:key="entry.id">

							<a v-bind:href="`#${entry.id}`" v-bind:class="[ LINK_CLASS, 'pl-3.5' ]">{{ entry.text }}</a>

							<ul v-if="entry.children.length" role="list" class="flex flex-col">

								<li v-for="child in entry.children" v-bind:key="child.id">

									<a v-bind:href="`#${child.id}`" v-bind:class="[ LINK_CLASS, 'pl-6' ]">{{ child.text }}</a>

								</li>

							</ul>

						</li>

					</ul>

				</nav>

			</div>

		</div>

	</aside>

</template>

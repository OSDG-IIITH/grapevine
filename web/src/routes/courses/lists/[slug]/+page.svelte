<script lang="ts">
	import { page } from '$app/stores';
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import { getList } from '$lib/api';
	import type { ListDetail, ListItem } from '$lib/types';
	import { term } from '$lib/utils';
	import Crumbs from '$lib/components/Crumbs.svelte';
	import SegBar from '$lib/components/SegBar.svelte';
	import BrowseCard from '$lib/components/BrowseCard.svelte';

	const SORTS = [['', 'Default'], ['rating', 'Rating'], ['reviews', 'Reviews']] as const;
	const VIEWS = [['list', 'List'], ['grid', 'Grid']] as const;

	let list = $state<ListDetail | null>(null);
	let missing = $state(false);
	let sort = $state('');
	let view = $state('list');

	const slug = $derived($page.params.slug ?? '');
	const t = $derived($page.url.searchParams.get('term') ?? '');
	const qs = $derived(t ? `?term=${t}` : '');

	onMount(() => {
		view = localStorage.getItem('listview') ?? 'list';
	});

	$effect(() => {
		const s = slug;
		const season = t[0];
		const year = Number(t.slice(1)) || undefined;
		getList(s, season, year).then((data) => {
			list = data;
			missing = !data;
		});
	});

	function setview(v: string) {
		view = v;
		localStorage.setItem('listview', v);
	}

	/** courses ordered by the picked sort, other items kept after them */
	function sorted(items: ListItem[]) {
		if (!sort) return items;
		const key = (it: ListItem) => (sort === 'rating' ? (it.course!.reviews_count ? it.course!.overall : -1) : it.course!.reviews_count);
		const courses = items.filter((it) => it.course).sort((a, b) => key(b) - key(a));
		return [...courses, ...items.filter((it) => !it.course)];
	}
</script>

<svelte:head>
	<title>{list?.title ?? 'List'} · grapevine</title>
</svelte:head>

{#snippet chips(opts: readonly (readonly [string, string])[], value: string, pick: (v: string) => void)}
	<div class="flex gap-[6px]">
		{#each opts as [v, label] (v)}
			<button
				type="button"
				aria-pressed={v === value}
				onclick={() => pick(v)}
				class="rounded-[5px] border px-[10px] py-[5px] text-[11px] tracking-[0.04em] transition-[color,background,border-color] duration-[120ms] {v === value ? 'border-[var(--accent-dim)] bg-[var(--accent-bg)] text-[var(--accent-2)]' : 'border-[var(--border)] text-[var(--fg-3)] hover:bg-[var(--bg-3)] hover:text-[var(--fg)]'}"
				style="font-family: var(--mono);"
			>{label}</button>
		{/each}
	</div>
{/snippet}

{#snippet note(it: ListItem)}
	{#if it.note}<span class="ml-2 whitespace-nowrap text-[11px] text-[var(--fg-3)]" style="font-family: var(--mono);">{it.note}</span>{/if}
{/snippet}

<div class="mx-auto w-full px-4 pb-[120px] pt-10 sm:px-8 {view === 'grid' ? 'max-w-[1180px]' : 'max-w-[880px]'}" style="animation: fadeUp 280ms cubic-bezier(.2,.6,.2,1) both;">
	<Crumbs items={[{ label: 'grapevine', href: '/' }, { label: 'courses', href: '/courses' }, { label: 'lists', href: `/courses/lists${qs}` }, { label: list?.title ?? slug }]} />

	{#if missing}
		<div class="rounded-[10px] border border-[var(--border)] bg-[var(--bg-2)] px-5 py-[60px] text-center text-[13px] text-[var(--fg-3)]">
			No such list.
		</div>
	{:else if list}
		<h1 class="m-0 mb-3 font-normal text-[var(--fg)]" style="font-family: var(--serif); font-size: clamp(30px, 5vw, 48px); line-height: 1.05; letter-spacing: -0.015em;">
			{list.title}
		</h1>
		<p class="m-0 mb-5 text-[13px] leading-[1.6] text-[var(--fg-2)]">
			{term(list.season, list.year)}{#if list.description}<span class="mx-2 text-[var(--fg-4)]">·</span>{list.description}{/if}
		</p>

		<div class="mb-7 flex flex-wrap items-center justify-between gap-3">
			{@render chips(SORTS, sort, (v) => (sort = v))}
			{@render chips(VIEWS, view, setview)}
		</div>

		{#each list.sections as s, i (i)}
			{@const items = sorted(s.items)}
			<section class="mb-7">
				{#if s.title}
					<h2 class="m-0 mb-3 text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--fg-3)]" style="font-family: var(--mono);">{s.title}</h2>
				{/if}
				{#if view === 'grid'}
					<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
						{#each items as it, j (j)}
							{#if it.course}
								<div class="relative">
									<BrowseCard kind="course" item={it.course} />
									{#if it.note}<span class="pointer-events-none absolute right-5 top-[18px] text-[11px] text-[var(--fg-3)]" style="font-family: var(--mono);">{it.note}</span>{/if}
								</div>
							{:else if it.ref}
								<a href="{base}/courses/lists/{it.ref}{qs}" class="flex min-h-[120px] flex-col justify-between gap-3 rounded-[10px] border border-dashed border-[var(--border-strong)] px-5 py-[18px] transition-colors duration-[120ms] hover:bg-[var(--bg-3)]">
									<span class="text-[15px] font-medium text-[var(--fg)]">{it.label}{@render note(it)}</span>
									<span class="text-[12px] text-[var(--accent-2)]">{it.reftitle ?? it.ref} →</span>
								</a>
							{:else}
								<div class="flex min-h-[120px] items-start rounded-[10px] border border-dashed border-[var(--border)] px-5 py-[18px] text-[15px] text-[var(--fg-2)]">
									<span>{it.label}{@render note(it)}</span>
								</div>
							{/if}
						{/each}
					</div>
				{:else}
					<div class="overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--bg-2)]">
						{#each items as it, j (j)}
							{@const row = 'flex items-center gap-3 border-t border-[var(--border)] px-4 py-3 first:border-t-0'}
							{#if it.course}
								{@const c = it.course}
								<a href="{base}/courses/{c.code}" class="{row} transition-colors duration-[120ms] hover:bg-[var(--bg-3)]">
									<span class="w-[64px] shrink-0 text-[11px] tracking-[0.04em] text-[var(--fg-3)]" style="font-family: var(--mono);">{c.code}</span>
									<span class="min-w-0 flex-1 text-[14px] text-[var(--fg)]">{c.name}{@render note(it)}</span>
									{#if c.reviews_count}
										<span class="hidden w-[80px] shrink-0 sm:block"><SegBar score={c.overall} size="sm" /></span>
										<span class="w-[64px] shrink-0 text-right text-[12px] text-[var(--fg)]" style="font-family: var(--mono);">{c.overall.toFixed(1)} <span class="text-[var(--fg-3)]">({c.reviews_count})</span></span>
									{:else}
										<span class="w-[64px] shrink-0 text-right text-[12px] text-[var(--fg-4)]" style="font-family: var(--mono);">—</span>
									{/if}
								</a>
							{:else if it.ref}
								<a href="{base}/courses/lists/{it.ref}{qs}" class="{row} transition-colors duration-[120ms] hover:bg-[var(--bg-3)]">
									<span class="w-[64px] shrink-0"></span>
									<span class="min-w-0 flex-1 text-[14px] text-[var(--fg)]">{it.label}{@render note(it)}</span>
									<span class="shrink-0 text-[12px] text-[var(--accent-2)]">{it.reftitle ?? it.ref} →</span>
								</a>
							{:else}
								<div class={row}>
									<span class="w-[64px] shrink-0"></span>
									<span class="min-w-0 flex-1 text-[14px] text-[var(--fg-2)]">{it.label}{@render note(it)}</span>
								</div>
							{/if}
						{/each}
					</div>
				{/if}
			</section>
		{/each}
	{/if}
</div>

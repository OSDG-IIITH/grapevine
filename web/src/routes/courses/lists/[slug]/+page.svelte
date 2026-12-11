<script lang="ts">
	import { page } from '$app/stores';
	import { base } from '$app/paths';
	import { getList } from '$lib/api';
	import type { ListDetail } from '$lib/types';
	import { term } from '$lib/utils';
	import Crumbs from '$lib/components/Crumbs.svelte';
	import SegBar from '$lib/components/SegBar.svelte';

	let list = $state<ListDetail | null>(null);
	let missing = $state(false);

	const slug = $derived($page.params.slug ?? '');
	const t = $derived($page.url.searchParams.get('term') ?? '');
	const qs = $derived(t ? `?term=${t}` : '');

	$effect(() => {
		const s = slug;
		const season = t[0];
		const year = Number(t.slice(1)) || undefined;
		getList(s, season, year).then((data) => {
			list = data;
			missing = !data;
		});
	});
</script>

<svelte:head>
	<title>{list?.title ?? 'List'} · grapevine</title>
</svelte:head>

<div class="mx-auto w-full max-w-[880px] px-4 pb-[120px] pt-10 sm:px-8" style="animation: fadeUp 280ms cubic-bezier(.2,.6,.2,1) both;">
	<Crumbs items={[{ label: 'grapevine', href: '/' }, { label: 'courses', href: '/courses' }, { label: 'lists', href: `/courses/lists${qs}` }, { label: list?.title ?? slug }]} />

	{#if missing}
		<div class="rounded-[10px] border border-[var(--border)] bg-[var(--bg-2)] px-5 py-[60px] text-center text-[13px] text-[var(--fg-3)]">
			No such list.
		</div>
	{:else if list}
		<h1 class="m-0 mb-3 font-normal text-[var(--fg)]" style="font-family: var(--serif); font-size: clamp(30px, 5vw, 48px); line-height: 1.05; letter-spacing: -0.015em;">
			{list.title}
		</h1>
		<p class="m-0 mb-7 text-[13px] leading-[1.6] text-[var(--fg-2)]">
			{term(list.season, list.year)}{#if list.description}<span class="mx-2 text-[var(--fg-4)]">·</span>{list.description}{/if}
		</p>

		{#each list.sections as s, i (i)}
			<section class="mb-7">
				{#if s.title}
					<h2 class="m-0 mb-3 text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--fg-3)]" style="font-family: var(--mono);">{s.title}</h2>
				{/if}
				<div class="overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--bg-2)]">
					{#each s.items as it, j (j)}
						{@const row = 'flex items-center gap-3 border-t border-[var(--border)] px-4 py-3 first:border-t-0'}
						{#if it.course}
							{@const c = it.course}
							<a href="{base}/courses/{c.code}" class="{row} transition-colors duration-[120ms] hover:bg-[var(--bg-3)]">
								<span class="w-[64px] shrink-0 text-[11px] tracking-[0.04em] text-[var(--fg-3)]" style="font-family: var(--mono);">{c.code}</span>
								<span class="min-w-0 flex-1 text-[14px] text-[var(--fg)]">
									{c.name}
									{#if it.note}<span class="ml-2 whitespace-nowrap text-[11px] text-[var(--fg-3)]" style="font-family: var(--mono);">{it.note}</span>{/if}
								</span>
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
								<span class="min-w-0 flex-1 text-[14px] text-[var(--fg)]">
									{it.label}
									{#if it.note}<span class="ml-2 whitespace-nowrap text-[11px] text-[var(--fg-3)]" style="font-family: var(--mono);">{it.note}</span>{/if}
								</span>
								<span class="shrink-0 text-[12px] text-[var(--accent-2)]">{it.reftitle ?? it.ref} →</span>
							</a>
						{:else}
							<div class={row}>
								<span class="w-[64px] shrink-0"></span>
								<span class="min-w-0 flex-1 text-[14px] text-[var(--fg-2)]">
									{it.label}
									{#if it.note}<span class="ml-2 whitespace-nowrap text-[11px] text-[var(--fg-3)]" style="font-family: var(--mono);">{it.note}</span>{/if}
								</span>
							</div>
						{/if}
					{/each}
				</div>
			</section>
		{/each}
	{/if}
</div>

<script lang="ts">
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import { getLists } from '$lib/api';
	import type { ListLean } from '$lib/types';
	import { readurl, writeurl } from '$lib/browse';
	import { term } from '$lib/utils';
	import Crumbs from '$lib/components/Crumbs.svelte';

	const GROUPS = [['electives', 'Electives'], ['semester', 'Semesters']] as const;

	let all = $state<ListLean[]>([]);
	let picked = $state('');
	let ready = $state(false);

	const terms = $derived([...new Set(all.map((l) => `${l.season}${l.year}`))]);
	const current = $derived(terms.includes(picked) ? picked : (terms[0] ?? ''));
	const shown = $derived(all.filter((l) => `${l.season}${l.year}` === current));

	onMount(async () => {
		picked = readurl({ term: '' }).term;
		all = (await getLists()) ?? [];
		ready = true;
	});

	$effect(() => {
		if (ready) writeurl({ term: current === terms[0] ? '' : current }, { term: '' });
	});

	function href(l: ListLean) {
		return `${base}/courses/lists/${l.slug}${l.season + l.year === terms[0] ? '' : `?term=${l.season}${l.year}`}`;
	}
</script>

<svelte:head>
	<title>Lists · grapevine</title>
</svelte:head>

<div class="mx-auto w-full max-w-[1180px] px-4 pb-[120px] pt-10 sm:px-8" style="animation: fadeUp 280ms cubic-bezier(.2,.6,.2,1) both;">
	<Crumbs items={[{ label: 'grapevine', href: '/' }, { label: 'courses', href: '/courses' }, { label: 'lists' }]} />

	<h1 class="m-0 mb-4 font-normal text-[var(--fg)]" style="font-family: var(--serif); font-size: clamp(30px, 5vw, 56px); line-height: 1.05; letter-spacing: -0.015em;">
		Lists
	</h1>

	{#if terms.length > 1}
		<div class="mb-[22px] flex flex-wrap gap-[6px]">
			{#each terms as t (t)}
				<button
					type="button"
					aria-pressed={t === current}
					onclick={() => (picked = t)}
					class="rounded-[5px] border px-[10px] py-[5px] text-[11px] tracking-[0.04em] transition-[color,background,border-color] duration-[120ms] {t === current ? 'border-[var(--accent-dim)] bg-[var(--accent-bg)] text-[var(--accent-2)]' : 'border-[var(--border)] text-[var(--fg-3)] hover:bg-[var(--bg-3)] hover:text-[var(--fg)]'}"
					style="font-family: var(--mono);"
				>{term(t[0], Number(t.slice(1)))}</button>
			{/each}
		</div>
	{:else if current}
		<div class="mb-[22px] text-[13px] text-[var(--fg-2)]">{term(current[0], Number(current.slice(1)))}</div>
	{/if}

	{#if ready && shown.length === 0}
		<div class="rounded-[10px] border border-[var(--border)] bg-[var(--bg-2)] px-5 py-[60px] text-center text-[13px] text-[var(--fg-3)]">
			No lists yet.
		</div>
	{/if}

	{#each GROUPS as [kind, label] (kind)}
		{@const lists = shown.filter((l) => l.kind === kind)}
		{#if lists.length}
			<section class="mb-8">
				<h2 class="m-0 mb-3 text-[11px] font-normal uppercase tracking-[0.08em] text-[var(--fg-3)]" style="font-family: var(--mono);">{label}</h2>
				<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{#each lists as l (l.slug)}
						<a
							href={href(l)}
							class="flex min-h-[104px] flex-col justify-between gap-4 rounded-[10px] border border-[var(--border)] px-5 py-[18px] transition-[background,border-color,transform] duration-[180ms] hover:-translate-y-px hover:border-[var(--border-strong)] hover:bg-[var(--bg-3)]"
							style="background: var(--bg-2); background-image: linear-gradient(180deg, rgba(107, 143, 111, 0.035), transparent 42%);"
						>
							<span class="text-[16px] font-medium leading-[1.3] tracking-[-0.01em] text-[var(--fg)]">{l.title}</span>
							<span class="flex items-center justify-between text-[11px] tracking-[0.04em] text-[var(--fg-3)]" style="font-family: var(--mono);">
								<span>{l.count} courses</span>
								<span class="text-[var(--fg-4)]">→</span>
							</span>
						</a>
					{/each}
				</div>
			</section>
		{/if}
	{/each}
</div>

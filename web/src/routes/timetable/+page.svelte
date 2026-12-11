<script lang="ts">
	import { onMount } from 'svelte';
	import { base } from '$app/paths';
	import { getPlan, savePicks } from '$lib/api';
	import type { Plan, PlanCourse, Pick } from '$lib/types';
	import { term } from '$lib/utils';
	import { DAYS, SLOTS, START, END, HUES, type Chosen, hhmm, credits, when, clashes, layout, score } from '$lib/plan';
	import { calendar } from '$lib/calendar';
	import { ics, download } from '$lib/ics';
	import Crumbs from '$lib/components/Crumbs.svelte';

	const K = 1.15;

	let plan = $state<Plan | null>(null);
	let picks = $state<Pick[]>([]);
	let ready = $state(false);
	let query = $state('');
	let active = $state(0);
	let half = $state<'H1' | 'H2'>('H1');

	onMount(async () => {
		plan = await getPlan();
		picks = plan?.picks ?? [];
		ready = true;
	});

	const byid = $derived(new Map((plan?.courses ?? []).map((c) => [c.offering_id, c])));

	const chosen = $derived<Chosen[]>(
		picks.flatMap((p, i) => {
			const course = byid.get(p.offering_id);
			const section = course?.sections.find((s) => s.name === p.section);
			return course && section ? [{ course, section, hue: HUES[i % HUES.length] }] : [];
		})
	);

	const results = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q || !plan) return [];
		return plan.courses
			.filter((c) => !picks.some((p) => p.offering_id === c.offering_id))
			.map((c) => ({ c, s: score(c, q) }))
			.filter((r) => r.s > 0)
			.sort((a, b) => b.s - a.s)
			.slice(0, 8)
			.map((r) => r.c);
	});

	const halved = $derived(chosen.some((c) => c.course.half === 'H1' || c.course.half === 'H2'));
	const days = $derived(layout(chosen.filter((c) => c.course.half !== (half === 'H1' ? 'H2' : 'H1'))));
	const total = $derived(chosen.reduce((n, c) => n + credits(c.course.ltpc), 0));

	const cal = $derived(plan ? calendar(plan.season, plan.year) : null);

	function exportics() {
		if (!plan || !cal) return;
		const name = term(plan.season, plan.year);
		download(ics(chosen, cal, `${name} timetable`), `${name.toLowerCase().replace(' ', '-')}-timetable.ics`);
	}

	function save() {
		if (plan) savePicks(plan.season, plan.year, picks);
	}

	function add(c: PlanCourse) {
		picks = [...picks, { offering_id: c.offering_id, section: c.sections[0].name }];
		query = '';
		save();
	}

	function remove(id: string) {
		picks = picks.filter((p) => p.offering_id !== id);
		save();
	}

	function setsection(id: string, section: string) {
		picks = picks.map((p) => (p.offering_id === id ? { ...p, section } : p));
		save();
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			active = Math.min(active + 1, results.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			active = Math.max(active - 1, 0);
		} else if (e.key === 'Enter' && results[active]) {
			add(results[active]);
		} else if (e.key === 'Escape') {
			query = '';
		}
	}

	function tags(c: PlanCourse) {
		return [c.half === 'H1' || c.half === 'H2' ? c.half : '', c.ltpc ? `${credits(c.ltpc)} cr` : ''].filter(Boolean).join(' · ');
	}
</script>

<svelte:head>
	<title>Timetable · grapevine</title>
</svelte:head>

<div class="mx-auto w-full max-w-[1440px] px-4 pb-[120px] pt-10 sm:px-8" style="animation: fadeUp 280ms cubic-bezier(.2,.6,.2,1) both;">
	<Crumbs items={[{ label: 'grapevine', href: '/' }, { label: 'timetable', href: '/timetable' }, ...(plan ? [{ label: term(plan.season, plan.year).toLowerCase() }] : [])]} />

	{#if ready && !plan}
		<div class="rounded-[10px] border border-[var(--border)] bg-[var(--bg-2)] px-5 py-[60px] text-center text-[13px] text-[var(--fg-3)]">
			No timetable yet.
		</div>
	{:else if plan}
		<div class="grid grid-cols-1 gap-4 xl:grid-cols-[300px_minmax(0,1fr)] xl:grid-rows-[auto_1fr] xl:gap-x-6">
			<div class="relative xl:col-start-1">
				<div class="flex items-center gap-[10px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-2)] px-[14px] py-[10px] transition-[border-color] duration-[120ms] focus-within:border-[var(--accent)] {query.trim() ? 'rounded-b-none' : ''}">
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="shrink-0 text-[var(--fg-3)]" aria-hidden="true">
						<circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
					</svg>
					<input
						bind:value={query}
						oninput={() => (active = 0)}
						{onkeydown}
						placeholder="Add a course"
						aria-label="Add a course"
						autocomplete="off"
						spellcheck="false"
						class="min-w-0 flex-1 border-0 bg-transparent text-[14px] text-[var(--fg)] outline-none placeholder:text-[var(--fg-4)]"
					/>
				</div>
				{#if query.trim()}
					<div class="absolute left-0 right-0 top-full z-10 overflow-hidden rounded-b-[10px] border border-t-0 border-[var(--border-strong)] bg-[var(--bg-2)]" style="box-shadow: 0 16px 40px rgba(0,0,0,0.4);">
						{#each results as c, i (c.offering_id)}
							{@const hits = c.sections.every((s) => clashes(c, s, chosen).length > 0) && chosen.length > 0}
							<button
								type="button"
								onclick={() => add(c)}
								onmouseenter={() => (active = i)}
								class="flex w-full flex-col gap-[2px] px-[14px] py-[9px] text-left transition-colors duration-[80ms] {i === active ? 'bg-[var(--bg-3)]' : ''}"
							>
								<span class="truncate text-[13px] text-[var(--fg)]">{c.name}</span>
								<span class="flex gap-2 text-[11px] text-[var(--fg-3)]" style="font-family: var(--mono);">
									<span>{c.code}</span>
									<span class="truncate">{when(c.sections[0].meetings)}</span>
									{#if hits}<span class="ml-auto shrink-0 text-[var(--danger)]">clash</span>{/if}
								</span>
							</button>
						{:else}
							<div class="px-[14px] py-3 text-[13px] text-[var(--fg-3)]">No courses match "{query.trim()}"</div>
						{/each}
					</div>
				{/if}
			</div>
			<section class="min-w-0 xl:col-start-2 xl:row-span-2 xl:row-start-1">
				{#if halved || (cal && chosen.length)}
					<div class="mb-3 flex items-center justify-end gap-2">
						{#if cal && chosen.length}
							<button
								type="button"
								onclick={exportics}
								title="Download your timetable as a calendar file for Google Calendar, Apple Calendar or Outlook"
								class="inline-flex items-center gap-[6px] rounded-[7px] border border-[var(--border)] px-[10px] py-[5px] text-[11px] text-[var(--fg-3)] transition-[color,background] duration-[120ms] hover:bg-[var(--bg-3)] hover:text-[var(--fg)]"
								style="font-family: var(--mono);"
							>
								<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
									<path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" />
								</svg>
								Export .ics
							</button>
						{/if}
						{#if halved}
						<div class="inline-flex rounded-[7px] border border-[var(--border)] p-[2px]" role="group" aria-label="Half of semester">
							{#each ['H1', 'H2'] as const as h (h)}
								<button
									type="button"
									aria-pressed={half === h}
									onclick={() => (half = h)}
									class="rounded-[5px] px-[12px] py-[4px] text-[11px] transition-[color,background] duration-[120ms] {half === h ? 'bg-[var(--bg-4)] text-[var(--fg)]' : 'text-[var(--fg-3)] hover:text-[var(--fg)]'}"
									style="font-family: var(--mono);"
								>{h}</button>
							{/each}
						</div>
						{/if}
					</div>
				{/if}

				<div class="overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[var(--bg-2)]">
					<div class="grid min-w-[640px] grid-cols-[48px_repeat(6,minmax(0,1fr))]">
						<div class="border-b border-[var(--border)]"></div>
						{#each DAYS as d (d)}
							<div class="border-b border-l border-[var(--border)] py-[10px] text-center text-[11px] uppercase tracking-[0.08em] text-[var(--fg-3)]" style="font-family: var(--mono);">{d}</div>
						{/each}

						<div class="relative" style="height: {(END - START) * K}px;">
							{#each SLOTS as s (s)}
								<div class="absolute right-2 -translate-y-[1px] text-[10px] text-[var(--fg-4)]" style="top: {(s - START) * K + 4}px; font-family: var(--mono);">{hhmm(s)}</div>
							{/each}
						</div>
						{#each days as blocks, d (d)}
							<div class="relative border-l border-[var(--border)]">
								{#each SLOTS as s (s)}
									<div class="absolute left-0 right-0 border-t border-dashed border-[var(--border)]" style="top: {(s - START) * K}px;"></div>
								{/each}
								{#each blocks as b (b.course.offering_id + b.meeting.starts)}
									<a
										href="{base}/courses/{b.course.code}"
										title="{b.course.name} · {hhmm(b.meeting.starts)}–{hhmm(b.meeting.ends)}"
										class="absolute flex flex-col gap-[2px] overflow-hidden rounded-[5px] py-[6px] transition-[filter] duration-[120ms] hover:brightness-115 {b.lanes > 1 ? 'px-[5px]' : 'px-2'}"
										style="top: {(b.meeting.starts - START) * K + 1}px; height: {(b.meeting.ends - b.meeting.starts) * K - 2}px; left: calc({(b.lane / b.lanes) * 100}% + 3px); width: calc({100 / b.lanes}% - 6px); background: hsl({b.hue} 16% 22%); {b.clash ? 'box-shadow: inset 0 0 0 1px var(--danger);' : ''}"
									>
										<span class="truncate text-[10.5px] text-[var(--fg-3)]" style="font-family: var(--mono);">{b.course.code}{b.meeting.lab ? ' · lab' : ''}</span>
										<span class="text-[12px] leading-[1.3] hyphens-auto text-[var(--fg)]">{b.course.name}</span>
									</a>
								{/each}
							</div>
						{/each}
					</div>
				</div>
			</section>
			{#if chosen.length}
				<ul class="m-0 flex list-none flex-col self-start overflow-hidden xl:col-start-1 xl:row-start-2 rounded-[10px] border border-[var(--border)] bg-[var(--bg-2)] p-0">
					{#each chosen as c (c.course.offering_id)}
						{@const hit = clashes(c.course, c.section, chosen)}
						<li class="group relative border-b border-[var(--border)] px-[14px] py-[11px] last:border-b-0">
							<div class="flex items-start gap-[10px]">
								<span class="mt-[6px] h-2 w-2 shrink-0 rounded-full" style="background: hsl({c.hue} 22% 42%);"></span>
								<div class="min-w-0 flex-1">
									<a href="{base}/courses/{c.course.code}" class="block truncate text-[13px] text-[var(--fg)] hover:underline hover:underline-offset-2">{c.course.name}</a>
									<div class="mt-[2px] flex gap-2 text-[11px] text-[var(--fg-3)]" style="font-family: var(--mono);">
										<span>{c.course.code}</span>
										{#if tags(c.course)}<span>{tags(c.course)}</span>{/if}
									</div>
									<div class="mt-[2px] text-[11px] text-[var(--fg-3)]" style="font-family: var(--mono);">{when(c.section.meetings)}</div>
									{#if c.course.sections.length > 1}
										<div class="mt-2 flex flex-wrap gap-[4px]">
											{#each c.course.sections as s (s.name)}
												<button
													type="button"
													title={s.audience}
													aria-label="Section {s.name}"
													aria-pressed={s.name === c.section.name}
													onclick={() => setsection(c.course.offering_id, s.name)}
													class="rounded-[5px] border px-[8px] py-[2px] text-[11px] transition-[color,background,border-color] duration-[120ms] {s.name === c.section.name ? 'border-[var(--accent-dim)] bg-[var(--accent-bg)] text-[var(--accent-2)]' : 'border-[var(--border)] text-[var(--fg-3)] hover:bg-[var(--bg-3)] hover:text-[var(--fg)]'}"
													style="font-family: var(--mono);"
												>{s.name}</button>
											{/each}
										</div>
									{/if}
									{#if hit.length}
										<div class="mt-[6px] text-[12px] leading-[1.4] text-[var(--danger)]">Clashes with {hit.join(', ')}</div>
									{/if}
								</div>
								<button
									type="button"
									aria-label="Remove {c.course.name}"
									onclick={() => remove(c.course.offering_id)}
									class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--fg-4)] transition-[color,background] duration-[120ms] hover:bg-[var(--bg-4)] hover:text-[var(--fg)]"
								>
									<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
								</button>
							</div>
						</li>
					{/each}
					<li class="flex items-center justify-between bg-[var(--bg-inset)] px-[14px] py-[10px] text-[12px] text-[var(--fg-3)]" style="font-family: var(--mono);">
						<span>{chosen.length} {chosen.length === 1 ? 'course' : 'courses'}</span>
						<span class="text-[var(--fg)]">{total} credits</span>
					</li>
				</ul>
			{/if}
		</div>
	{/if}
</div>

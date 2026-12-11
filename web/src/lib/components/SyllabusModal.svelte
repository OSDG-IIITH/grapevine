<script lang="ts">
	import { renderdoc } from '$lib/markdown';
	import { term } from '$lib/utils';
	import type { Offering } from '$lib/types';

	interface Props {
		code: string;
		offering: Offering;
		onclose: () => void;
	}

	let { code, offering, onclose }: Props = $props();

	const html = $derived(renderdoc(offering.syllabus ?? ''));

	function portal(node: HTMLElement) {
		document.body.appendChild(node);
		return { destroy() { node.remove(); } };
	}

	$effect(() => {
		document.body.style.overflow = 'hidden';
		return () => { document.body.style.overflow = ''; };
	});
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
	use:portal
	role="presentation"
	class="fixed inset-0 z-[210] flex items-center justify-center p-4 sm:p-6"
	style="background: rgba(10,14,12,0.62); backdrop-filter: blur(4px); animation: fadeIn 160ms ease-out;"
	onclick={onclose}
>
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		class="flex max-h-[min(820px,100%)] w-[min(720px,100%)] flex-col overflow-hidden rounded-xl border border-[var(--border-strong)]"
		style="background: var(--bg-2); background-image: linear-gradient(180deg, rgba(107,143,111,0.04), transparent 40%); animation: fadeUp 200ms cubic-bezier(.2,.6,.2,1);"
		onclick={(e) => e.stopPropagation()}
		role="dialog"
		aria-modal="true"
		aria-label="Syllabus"
		tabindex="-1"
	>
		<div class="flex items-center justify-between gap-3 border-b border-[var(--border)] p-[18px_20px]">
			<div class="flex items-baseline gap-3">
				<div class="text-[24px] text-[var(--fg)]" style="font-family: var(--serif);">Syllabus</div>
				<div class="text-[12px] text-[var(--fg-3)]" style="font-family: var(--mono);">{code} · {term(offering.season, offering.year)}</div>
			</div>
			<button
				type="button"
				aria-label="Close"
				onclick={onclose}
				class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--fg-3)] transition-[color,background] duration-[120ms] hover:bg-[var(--bg-4)] hover:text-[var(--fg)]"
			>
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
					<path d="M18 6 6 18M6 6l12 12" />
				</svg>
			</button>
		</div>

		<div class="review-prose syllabus-prose overflow-y-auto p-[20px_24px_28px] text-[14px] leading-[1.65] text-[var(--fg-2)]">
			{@html html}
		</div>
	</div>
</div>

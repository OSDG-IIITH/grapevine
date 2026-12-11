/** read browse state from the url query, falling back to the given defaults */
export function readurl<T extends Record<string, string | number>>(defaults: T): T {
	const params = new URLSearchParams(window.location.search);
	const out = { ...defaults };
	for (const k of Object.keys(defaults) as (keyof T & string)[]) {
		const v = params.get(k);
		if (v === null) continue;
		out[k] = (typeof defaults[k] === 'number' ? Number(v) || defaults[k] : v) as T[typeof k];
	}
	return out;
}

/** mirror browse state into the url so back navigation restores it */
export function writeurl(state: Record<string, string | number>, defaults: Record<string, string | number>) {
	const url = new URL(window.location.href);
	for (const [k, v] of Object.entries(state)) {
		if (v === defaults[k] || v === '') url.searchParams.delete(k);
		else url.searchParams.set(k, String(v));
	}
	if (url.href !== window.location.href) history.replaceState(history.state, '', url);
}

/** cards per page: as many rows as fit the window once the page title scrolls away, at least three */
export function fit(w: number, h: number) {
	const cols = w >= 1024 ? 3 : w >= 640 ? 2 : 1;
	if (cols === 1) return 9;
	return cols * Math.max(3, Math.floor((h - 260) / 134));
}

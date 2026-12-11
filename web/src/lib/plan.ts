import type { Meeting, PlanCourse, PlanSection } from './types';

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const SLOTS = [510, 605, 700, 840, 935, 1030];
export const START = 510;
export const END = 1120;
export const HUES = [145, 205, 32, 280, 100, 55, 180, 240];

export interface Chosen {
	course: PlanCourse;
	section: PlanSection;
	hue: number;
}

export interface Block extends Chosen {
	meeting: Meeting;
	lane: number;
	lanes: number;
	clash: boolean;
}

/** minutes since midnight as 24h "8:30" */
export function hhmm(m: number): string {
	return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

/** credits from an l-t-p-c string */
export function credits(ltpc: string | null): number {
	return Number(ltpc?.split('-')[3]) || 0;
}

/** compact meeting summary like "Mon Thu 10:05, Wed 14:00" */
export function when(meetings: Meeting[]): string {
	const groups = new Map<number, number[]>();
	for (const m of meetings) groups.set(m.starts, [...(groups.get(m.starts) ?? []), m.day]);
	return [...groups].map(([t, d]) => `${d.map((x) => DAYS[x]).join(' ')} ${hhmm(t)}`).join(', ');
}

function overlap(a: Meeting, b: Meeting): boolean {
	return a.day === b.day && a.starts < b.ends && b.starts < a.ends;
}

/** whether two courses can run at the same time of the semester */
function together(a: PlanCourse['half'], b: PlanCourse['half']): boolean {
	return !((a === 'H1' && b === 'H2') || (a === 'H2' && b === 'H1'));
}

/** names of chosen courses that clash with a course section */
export function clashes(course: PlanCourse, section: PlanSection, chosen: Chosen[]): string[] {
	return chosen
		.filter((o) => o.course.offering_id !== course.offering_id && together(o.course.half, course.half))
		.filter((o) => o.section.meetings.some((m) => section.meetings.some((t) => overlap(m, t))))
		.map((o) => o.course.name);
}

/** per-day blocks, with overlapping ones split into lanes */
export function layout(chosen: Chosen[]): Block[][] {
	const days: Block[][] = DAYS.map(() => []);
	for (const c of chosen) {
		for (const meeting of c.section.meetings) days[meeting.day].push({ ...c, meeting, lane: 0, lanes: 1, clash: false });
	}
	for (const day of days) {
		day.sort((a, b) => a.meeting.starts - b.meeting.starts);
		let group: Block[] = [];
		let ends: number[] = [];
		let reach = 0;
		const flush = () => {
			for (const b of group) b.lanes = ends.length;
			group = [];
			ends = [];
		};
		for (const b of day) {
			if (b.meeting.starts >= reach) flush();
			let lane = ends.findIndex((e) => e <= b.meeting.starts);
			if (lane < 0) lane = ends.push(0) - 1;
			ends[lane] = b.meeting.ends;
			b.lane = lane;
			b.clash = day.some((o) => o.course !== b.course && overlap(o.meeting, b.meeting));
			group.push(b);
			reach = Math.max(reach, b.meeting.ends);
		}
		flush();
	}
	return days;
}

const STOP = new Set(['and', 'of', 'the', 'for', 'in', 'to', 'a', 'an', 'with', 'on']);

/** how well a query fits a course, 0 for no match */
export function score(course: PlanCourse, query: string): number {
	const q = query.toLowerCase().trim();
	const keys = [course.code, ...course.shortnames].map((k) => k.toLowerCase());
	const name = course.name.toLowerCase();
	const words = [name, ...keys, ...course.faculty.map((f) => f.toLowerCase())].join(' ').split(/[^a-z0-9.]+/);
	const initials = name.split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w)).map((w) => w[0]).join('');
	if (keys.includes(q)) return 6;
	if (keys.some((k) => k.startsWith(q)) || initials.startsWith(q)) return 5;
	if (name.startsWith(q)) return 4;
	if (q.split(/\s+/).every((t) => words.some((w) => w.startsWith(t)))) return 3;
	if (words.join(' ').includes(q)) return 2;
	return q.length > 2 && prefixes(q.replace(/\s+/g, ''), name.split(/[^a-z0-9]+/).filter(Boolean)) ? 1 : 0;
}

/** whether q splits into prefixes of words in order, "linalg" -> linear algebra */
function prefixes(q: string, words: string[], from = 0): boolean {
	if (!q) return true;
	for (let j = from; j < words.length; j++) {
		for (let k = Math.min(q.length, words[j].length); k > 0; k--) {
			if (words[j].startsWith(q.slice(0, k)) && prefixes(q.slice(k), words, j + 1)) return true;
		}
	}
	return false;
}

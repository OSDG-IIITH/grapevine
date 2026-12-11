import type { TermCalendar } from './calendar';
import type { Chosen } from './plan';
import type { Meeting } from './types';

const TZ = 'Asia/Kolkata';
const DAY = 86_400_000;

/** "2027-01-05" -> utc midnight ms */
function parse(d: string): number {
	return Date.parse(`${d}T00:00:00Z`);
}

/** utc ms -> "20270105" */
function ymd(t: number): string {
	return new Date(t).toISOString().slice(0, 10).replaceAll('-', '');
}

/** minutes since midnight -> "083000" */
function hms(m: number): string {
	return `${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`;
}

/** timetable day (0 = Mon) of a utc date */
function weekday(t: number): number {
	return (new Date(t).getUTCDay() + 6) % 7;
}

const NOON = 780; // 13:00, forenoon classes start before this
const MAKEUP_SHIFT = 330; // forenoon slots 1-3 move to afternoon slots 4-6

/** whole days off, and half days off as "FN"/"AN" keyed by date */
function offdays(off: string[]): { full: Set<number>; half: Map<number, 'FN' | 'AN'> } {
	const full = new Set<number>();
	const half = new Map<number, 'FN' | 'AN'>();
	for (const o of off) {
		const [range, part] = o.split(' ');
		const [a, b = a] = range.split('..');
		for (let t = parse(a); t <= parse(b); t += DAY) {
			if (part === 'FN' || part === 'AN') half.set(t, part);
			else full.add(t);
		}
	}
	return { full, half };
}

interface Occurrence {
	date: number;
	starts: number;
	ends: number;
}

/** when a weekly meeting actually happens between two dates: its regular weeks, which of those are skipped, and extra one-offs */
export function occurrences(m: Meeting, from: number, to: number, cal: TermCalendar) {
	const { full, half } = offdays(cal.off);
	const swapped = new Set(cal.swaps.map((s) => parse(s.on)));
	const madeup = new Set(cal.makeups.map((x) => parse(x.on)));
	const fn = m.starts < NOON;
	const regular: number[] = [];
	const skipped: number[] = [];
	for (let t = from; t <= to; t += DAY) {
		if (weekday(t) !== m.day) continue;
		regular.push(t);
		const out =
			full.has(t) || half.get(t) === (fn ? 'FN' : 'AN') || swapped.has(t) || (madeup.has(t) && !fn);
		if (out) skipped.push(t);
	}
	const extra: Occurrence[] = [];
	for (const s of cal.swaps) {
		const t = parse(s.on);
		if (s.follows === m.day && t >= from && t <= to && !full.has(t)) extra.push({ date: t, starts: m.starts, ends: m.ends });
	}
	if (fn) {
		for (const x of cal.makeups) {
			const [on, src] = [parse(x.on), parse(x.from)];
			if (weekday(src) === m.day && src >= from && src <= to && on <= to)
				extra.push({ date: on, starts: m.starts + MAKEUP_SHIFT, ends: m.ends + MAKEUP_SHIFT });
		}
	}
	return { regular, skipped, extra };
}

function escape(s: string): string {
	return s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
}

/** fold to 75 octets per line, as rfc 5545 asks */
function fold(line: string): string {
	const bytes = new TextEncoder().encode(line);
	if (bytes.length <= 75) return line;
	const parts: string[] = [];
	let cur = '';
	let len = 0;
	for (const ch of line) {
		const n = new TextEncoder().encode(ch).length;
		if (len + n > (parts.length ? 74 : 75)) {
			parts.push(cur);
			cur = '';
			len = 0;
		}
		cur += ch;
		len += n;
	}
	parts.push(cur);
	return parts.join('\r\n ');
}

/** an ics calendar with one weekly recurring event per meeting of the chosen sections */
export function ics(chosen: Chosen[], cal: TermCalendar, name: string): string {
	const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
	const lines = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//grapevine//timetable//EN',
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		`X-WR-CALNAME:${escape(name)}`,
		`X-WR-TIMEZONE:${TZ}`,
		'BEGIN:VTIMEZONE',
		`TZID:${TZ}`,
		'BEGIN:STANDARD',
		'DTSTART:19700101T000000',
		'TZOFFSETFROM:+0530',
		'TZOFFSETTO:+0530',
		'TZNAME:IST',
		'END:STANDARD',
		'END:VTIMEZONE'
	];

	for (const { course, section } of chosen) {
		const from = parse(course.half === 'H2' ? cal.h2start : cal.start);
		const to = parse(course.half === 'H1' ? cal.h1end : cal.end);
		const about = escape(
			[course.code, section.name ? `Section ${section.name}` : '', course.faculty.join(', ')].filter(Boolean).join('\n')
		);
		for (const m of section.meetings) {
			const { regular, skipped, extra } = occurrences(m, from, to, cal);
			const uid = `${course.offering_id}-${section.name || 'x'}-${m.day}-${m.starts}`;
			const summary = `SUMMARY:${escape(`${course.name}${m.lab ? ' (lab)' : ''}`)}`;
			if (regular.length > skipped.length) {
				const first = regular[0];
				lines.push(
					'BEGIN:VEVENT',
					`UID:${uid}@grapevine`,
					`DTSTAMP:${stamp}`,
					`DTSTART;TZID=${TZ}:${ymd(first)}T${hms(m.starts)}`,
					`DTEND;TZID=${TZ}:${ymd(first)}T${hms(m.ends)}`,
					// 18:29:59Z is the last second of the day in IST
					`RRULE:FREQ=WEEKLY;UNTIL=${ymd(to)}T182959Z`,
					// one per line so no line needs folding mid-value
					...skipped.map((t) => `EXDATE;TZID=${TZ}:${ymd(t)}T${hms(m.starts)}`),
					summary,
					`DESCRIPTION:${about}`,
					'END:VEVENT'
				);
			}
			// one-off events, not RDATE, since some calendar apps ignore RDATE on import
			for (const x of extra) {
				lines.push(
					'BEGIN:VEVENT',
					`UID:${uid}-${ymd(x.date)}@grapevine`,
					`DTSTAMP:${stamp}`,
					`DTSTART;TZID=${TZ}:${ymd(x.date)}T${hms(x.starts)}`,
					`DTEND;TZID=${TZ}:${ymd(x.date)}T${hms(x.ends)}`,
					summary,
					`DESCRIPTION:${about}`,
					'END:VEVENT'
				);
			}
		}
	}
	lines.push('END:VCALENDAR');
	return lines.map(fold).join('\r\n') + '\r\n';
}

/** start a browser download of the calendar */
export function download(text: string, filename: string) {
	const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}

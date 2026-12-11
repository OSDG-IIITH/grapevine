/** academic calendar per term, needed to turn the weekly timetable into dated events */
export interface TermCalendar {
	/** first day of classes, YYYY-MM-DD */
	start: string;
	/** last day of classes */
	end: string;
	/** last day of classes for H1 courses */
	h1end: string;
	/** first day of classes for H2 courses */
	h2start: string;
	/**
	 * days with no classes: "2027-01-26", inclusive ranges "2027-02-25..2027-03-01",
	 * or one half of a day, "2027-02-15 FN" (before 1pm) or "2027-02-24 AN" (after)
	 */
	off: string[];
	/** days that run another weekday's schedule; follows is 0 = Mon .. 5 = Sat */
	swaps: { on: string; follows: number }[];
	/** the forenoon classes of `from` are held in the afternoon of `on`, three slots later */
	makeups: { on: string; from: string }[];
}

/** keyed by season + two-digit year, e.g. "S27" */
export const CALENDARS: Record<string, TermCalendar> = {
	// from Almanac Spring 2027 v1 (28-10-2026)
	S27: {
		start: '2027-01-02',
		end: '2027-04-27',
		h1end: '2027-02-24',
		h2start: '2027-03-02',
		off: [
			'2027-01-14', // bhogi
			'2027-01-15', // pongal / sankranti
			'2027-01-16', // no classwork
			'2027-01-26', // republic day
			'2027-02-12..2027-02-13', // felicity
			'2027-02-15 FN', // forenoon classwork cancelled
			'2027-02-24 AN', // mid exams
			'2027-02-25..2027-03-01', // mid exams
			'2027-03-06', // mahasivaratri
			'2027-03-10', // ramzan
			'2027-03-13', // r&d showcase
			'2027-03-23', // holi
			'2027-03-26', // good friday
			'2027-04-07' // ugadi
		],
		swaps: [
			{ on: '2027-01-27', follows: 1 },
			{ on: '2027-03-11', follows: 2 },
			{ on: '2027-04-26', follows: 2 }
		],
		makeups: [
			{ on: '2027-01-20', from: '2027-01-16' },
			{ on: '2027-02-20', from: '2027-02-15' }
		]
	}
};

export function calendar(season: string, year: number): TermCalendar | null {
	return CALENDARS[`${season}${year % 100}`] ?? null;
}

export interface CourseLean {
	id: string;
	code: string;
	name: string;
	overall: number;
	shortnames: string[];
	reviews_count: number;
	difficulty: number;
	workload: number;
	teaching: number;
	grading: number;
	content: number;
}

export interface ListLean {
	slug: string;
	title: string;
	kind: 'semester' | 'electives';
	season: string;
	year: number;
	count: number;
}

export interface ListItem {
	course: CourseLean | null;
	label: string | null;
	ref: string | null;
	reftitle: string | null;
	note: string;
}

export interface ListDetail {
	slug: string;
	title: string;
	description: string;
	kind: 'semester' | 'electives';
	season: string;
	year: number;
	sections: { title: string; items: ListItem[] }[];
}

export interface FacultyLean {
	id: string;
	name: string;
	slug: string;
	labs: { id: string; name: string; short: string }[];
	overall: number;
	reviews_count: number;
	research: number;
	availability: number;
	mentorship: number;
	support: number;
	workload: number;
}

export type CourseSort = 'rating_desc' | 'rating_asc' | 'name_asc' | 'name_desc' | 'reviews_desc' | 'reviews_asc' | 'difficulty_desc' | 'difficulty_asc' | 'workload_desc' | 'workload_asc' | 'teaching_desc' | 'teaching_asc' | 'grading_desc' | 'grading_asc' | 'content_desc' | 'content_asc';

export type FacultySort = 'rating_desc' | 'rating_asc' | 'name_asc' | 'name_desc' | 'reviews_desc' | 'reviews_asc' | 'mentorship_desc' | 'mentorship_asc' | 'availability_desc' | 'availability_asc' | 'support_desc' | 'support_asc' | 'research_desc' | 'research_asc' | 'workload_desc' | 'workload_asc';

export interface FacultyDetail {
	id: string;
	name: string;
	slug: string;
	bio: string;
	title: string;
	overall: number;
	labs: { id: string; name: string; short: string }[];
	offerings: { id: string; code: string; season: string; year: number; course: { id: string; code: string; name: string } }[];
}

export interface LabLean {
	id: string;
	name: string;
	short: string;
	description: string;
	facultycount: number;
	overall: number;
}

export interface LabDetail {
	id: string;
	name: string;
	short: string;
	description: string;
	facultycount: number;
	overall: number;
	axes: Record<string, number>;
	faculty: { id: string; name: string; slug: string; title: string; overall: number }[];
}

export interface Offering {
	id: string;
	code: string;
	season: string;
	year: number;
	faculty: { id: string; name: string; slug?: string }[];
	syllabus?: string | null;
}

export interface ProposedOfferingLean {
	id: string;
	season: string;
	year: number;
}

export interface CourseRef {
	id: string;
	code: string;
	name: string;
}

export interface CourseDetail {
	id: string;
	code: string;
	name: string;
	description: string;
	overall: number;
	shortnames: string[];
	predecessors: CourseRef[];
	successors: CourseRef[];
	offerings: Offering[];
	proposed_offerings: ProposedOfferingLean[];
}

export interface ProposedOfferingResponse {
	id: string;
	course_code: string;
	course_name: string;
	season: string;
	year: number;
	faculty: string[];
	reviews: ProposedReviewResponse[];
}

export interface ProposedReviewResponse {
	id: string;
	body: string;
	difficulty: number;
	teaching: number;
	grading: number;
	content: number;
	workload: number;
	author_name: string | null;
	created_at: string;
}

export interface CourseReview {
	id: string;
	offering_id: string;
	author: { id: string; display_name: string } | null;
	anonymous: boolean;
	difficulty: number;
	teaching: number;
	grading: number;
	content: number;
	workload: number;
	overall: number;
	body: string;
	score: number;
	upvotes: number;
	downvotes: number;
	user_vote: 1 | -1 | null;
	edited_at: string | null;
	created_at: string;
}

export interface AdvisorReview {
	id: string;
	author: { id: string; display_name: string } | null;
	anonymous: boolean;
	research: number;
	availability: number;
	mentorship: number;
	support: number;
	workload: number;
	overall: number;
	body: string;
	score: number;
	upvotes: number;
	downvotes: number;
	user_vote: 1 | -1 | null;
	edited_at: string | null;
	created_at: string;
}

export interface LegacyCourseReview {
	id: string;
	body: string | null;
	original_rating: number | null;
	score: number;
	upvotes: number;
	downvotes: number;
	user_vote: 1 | -1 | null;
	created_at: string;
}

export interface LegacyAdvisorReview {
	id: string;
	body: string | null;
	original_rating: number | null;
	score: number;
	upvotes: number;
	downvotes: number;
	user_vote: 1 | -1 | null;
	created_at: string;
}

export interface Answer {
	id: string;
	question_id: string;
	offering_id: string | null;
	author: { id: string; display_name: string } | null;
	anonymous: boolean;
	body: string;
	score: number;
	upvotes: number;
	downvotes: number;
	user_vote: 1 | -1 | null;
	mine: boolean;
	reviewer: boolean;
	source: string | null;
	edited_at: string | null;
	created_at: string;
}

export interface Question {
	id: string;
	author: { id: string; display_name: string } | null;
	anonymous: boolean;
	body: string;
	votes: number;
	voted: boolean;
	mine: boolean;
	source: string | null;
	answers: Answer[];
	edited_at: string | null;
	created_at: string;
}

export type QaTarget = { course: string } | { faculty: string };
export type QaSort = 'top' | 'new' | 'unanswered';

export interface ExternalCourseReview {
	id: string;
	course_id: string;
	offering_id?: string;
	body: string;
	score: number;
	upvotes: number;
	downvotes: number;
	user_vote?: 1 | -1 | null;
	source_note?: string;
	added_by?: string;
	added_by_display_name?: string;
	created_at: string;
}

export interface ExternalAdvisorReview {
	id: string;
	faculty_id: string;
	body: string;
	score: number;
	upvotes: number;
	downvotes: number;
	user_vote?: 1 | -1 | null;
	source_note?: string;
	added_by?: string;
	added_by_display_name?: string;
	created_at: string;
}

export interface AdminExternalCourseReview {
	id: string;
	course_id: string;
	course_code: string;
	course_name: string;
	offering_id?: string;
	body: string;
	source_note?: string;
	added_by: string;
	added_by_display_name: string;
	score: number;
	upvotes: number;
	downvotes: number;
	created_at: string;
}

export interface AdminExternalAdvisorReview {
	id: string;
	faculty_id: string;
	faculty_slug: string;
	faculty_name: string;
	body: string;
	source_note?: string;
	added_by: string;
	added_by_display_name: string;
	score: number;
	upvotes: number;
	downvotes: number;
	created_at: string;
}

export const COURSE_AXIS_ORDER = ['difficulty', 'workload', 'teaching', 'grading', 'content'] as const;

export const COURSE_AXIS_LABELS: Record<string, string> = {
	difficulty: 'Easiness',
	workload: 'Workload',
	teaching: 'Teaching',
	grading: 'Grading',
	content: 'Content'
};

export const COURSE_AXIS_SCALE_LABELS: Record<string, { low: string; high: string }> = {
	difficulty: { low: 'very difficult', high: 'very easy' },
	workload: { low: 'very heavy', high: 'very light' },
	teaching: { low: 'very poor', high: 'very good' },
	grading: { low: 'very harsh', high: 'very lenient' },
	content: { low: 'very dull', high: 'very engaging' }
};

export const ADVISOR_AXIS_ORDER = ['research', 'availability', 'mentorship', 'support', 'workload'] as const;

export const ADVISOR_AXIS_LABELS: Record<string, string> = {
	research: 'Research',
	availability: 'Availability',
	mentorship: 'Mentorship',
	support: 'Support',
	workload: 'Workload'
};

export const ADVISOR_AXIS_SCALE_LABELS: Record<string, { low: string; high: string }> = {
	research: { low: 'very poor', high: 'excellent' },
	availability: { low: 'rarely available', high: 'very available' },
	mentorship: { low: 'very poor', high: 'excellent' },
	support: { low: 'very poor', high: 'excellent' },
	workload: { low: 'very heavy', high: 'very light' }
};

export interface FlagResponse {
	id: string;
	reason: string;
	created_at: string;
	review_type: 'course' | 'advisor' | 'question' | 'answer';
	review_id: string;
	review_body: string;
	reporter: { id: string; display_name: string };
	course_code?: string;
	offering_code?: string;
	faculty_name?: string;
}

export type ReportTarget = 'course' | 'faculty' | 'lab' | 'offering';

export interface ReportResponse {
	id: string;
	target_type: ReportTarget;
	target_id: string;
	course_code?: string;
	target_label: string;
	reason: string;
	created_at: string;
	reporter_id: string;
	reporter_name: string;
	has_faculty_suggestion: boolean;
	current_faculty: { id: string; name: string }[];
	suggested_faculty: { id: string; name: string }[];
}

export type CourseReportSubmission =
	| { kind: 'course'; reason: string }
	| { kind: 'offering'; offering_id: string; reason: string; faculty_ids?: string[] };

export interface SearchResult {
	type: 'course' | 'faculty' | 'lab';
	name: string;
	code?: string;
	slug?: string;
	shortname?: string;
}

export interface AuthUser {
	id: string;
	display_name: string;
	is_admin: boolean;
	verified: boolean;
	username: string | null;
	cas_id: string | null;
	auth_method: 'cas' | 'local';
	security_question: string | null;
	has_recovery_code: boolean;
}

export interface CreateCourse {
	code: string;
	name: string;
	description: string;
}

export interface CreateFaculty {
	name: string;
	slug: string;
}

export interface CreateLab {
	name: string;
	short: string;
}

export interface CreateCourseReview {
	anonymous: boolean;
	difficulty: number;
	teaching: number;
	grading: number;
	content: number;
	workload: number;
	overall: number;
	body: string;
}

export interface EditCourseReview extends Partial<CreateCourseReview> {}

export interface CreateAdvisorReview {
	anonymous: boolean;
	research: number;
	availability: number;
	mentorship: number;
	support: number;
	workload: number;
	overall: number;
	body: string;
}

export interface EditAdvisorReview extends Partial<CreateAdvisorReview> {}

export interface MyReviews {
	course: CourseReview[];
	advisor: AdvisorReview[];
}

export interface DraftData {
	offering_id?: string;
	axes?: Record<string, number>;
	overall?: number | null;
	body?: string;
	anonymous?: boolean;
	propose?: { season: string; year: string; faculty_ids: string[] };
}

export interface Draft {
	id: string;
	course_id: string | null;
	course_code: string | null;
	course_name: string | null;
	faculty_id: string | null;
	faculty_slug: string | null;
	faculty_name: string | null;
	data: DraftData;
	updated_at: string;
}

export interface SaveDraft {
	course_id?: string;
	faculty_id?: string;
	data: DraftData;
}

export interface PatchCourse {
	code?: string;
	name: string;
	description: string;
	predecessor_ids?: string[];
	successor_ids?: string[];
	shortnames?: string[];
}

export interface PatchFaculty {
	name: string;
	slug: string;
	bio: string;
	lab_ids: string[];
}

export interface PatchLab {
	name: string;
	short: string;
	description: string;
}

export interface AuditLog {
	id: string;
	admin_id: string;
	admin_name: string;
	action: string;
	target_type: string;
	target_id: string;
	target_name?: string | null;
	target_course_code?: string | null;
	previous_state: Record<string, unknown> | null;
	created_at: string;
}

export interface AuditLogPage {
	logs: AuditLog[];
	total: number;
	has_more: boolean;
}

export interface Meeting {
	day: number;
	starts: number;
	ends: number;
	lab: boolean;
}

export interface PlanSection {
	name: string;
	audience: string;
	meetings: Meeting[];
}

export interface PlanCourse {
	offering_id: string;
	code: string;
	name: string;
	shortnames: string[];
	ltpc: string | null;
	half: 'full' | 'H1' | 'H2' | null;
	faculty: string[];
	sections: PlanSection[];
}

export interface Pick {
	offering_id: string;
	section: string;
}

export interface Plan {
	season: string;
	year: number;
	courses: PlanCourse[];
	picks: Pick[];
}

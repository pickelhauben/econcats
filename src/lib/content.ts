// All site content goes through this file. Pages only use these helpers.
//
// The eight sheet-backed collections are loaded once per build from the
// "ESA Website Content" Google Sheet (published CSV URLs in src/data/sources.json).
// If a URL is empty or the fetch fails, the matching src/data/*.json file is used instead.
import site from '../data/site.json';
import sources from '../data/sources.json';
import { loadCollection } from './sheet';

import eventsJson from '../data/events.json';
import projectsJson from '../data/projects.json';
import learningJson from '../data/learning.json';
import boardJson from '../data/board.json';
import advisorsJson from '../data/advisors.json';
import alumniJson from '../data/alumni.json';
import supportersJson from '../data/supporters.json';
import achievementsJson from '../data/achievements.json';
import membersJson from '../data/members.json';
import speakersJson from '../data/speakers.json';

const [events, projects, boardData, advisorsData, alumniData, supporters, achievementsData, membersData] = await Promise.all([
  loadCollection('events', sources.events, eventsJson as unknown[], {
    listFields: ['photos'],
    expectedColumns: ['date', 'time', 'title', 'type', 'pillar', 'location', 'summary', 'photos', 'photo_alts', 'recap'],
  }),
  loadCollection('projects', sources.projects, projectsJson as unknown[], {
    expectedColumns: ['id', 'title', 'status', 'pillar', 'summary', 'lead_role', 'link'],
  }),
  loadCollection('board', sources.board, boardJson as unknown[], {
    expectedColumns: ['role', 'name', 'year', 'major', 'photo', 'bio', 'linkedin', 'group'],
  }),
  loadCollection('advisors', sources.advisors, advisorsJson as unknown[], {
    expectedColumns: ['name', 'title', 'department', 'photo'],
  }),
  loadCollection('alumni', sources.alumni, alumniJson as unknown[], {
    listFields: ['org'],
    expectedColumns: ['name', 'years', 'org', 'now', 'quote', 'photo', 'linkedin', 'permission'],
  }),
  loadCollection('supporters', sources.supporters, supportersJson as unknown[], {
    expectedColumns: ['name', 'type', 'year', 'permission'],
  }),
  loadCollection('achievements', sources.achievements, achievementsJson as unknown[], {
    expectedColumns: ['org', 'title', 'year'],
  }),
  loadCollection('members', sources.members, membersJson as unknown[], {
    expectedColumns: ['name', 'year', 'through', 'permission'],
  }),
]);

/** "Thursdays at 5 PM during the semester", built from site.json */
export const meetingsLine = `${site.meetingDay} at ${site.meetingTime} during the semester`;

export type Pillar = 'Connect' | 'Grow' | 'Access';

export type EventType =
  | 'General meeting' | 'Speaker' | 'Workshop' | 'Exam review' | 'Social'
  | 'ODE' | 'WEC' | 'Service' | 'Collaboration' | 'Innovative Technology' | 'Recognition';

export interface EventItem {
  date: string; // YYYY-MM-DD
  time: string; // e.g. "5 PM"; may be empty
  title: string;
  type: EventType;
  pillar: Pillar;
  location: string; // may be empty
  summary: string;
  photos?: string[]; // paths under src/assets/photos/, e.g. "fall-2026/ode-info-1.jpg"
  photo_alts?: string; // one description per photo, in the same order, separated by "|"
  recap?: string; // 2–3 sentences, for past events
  draft?: boolean;
}

/** Today's date in Arizona, as YYYY-MM-DD (computed at build time). */
export function todayInArizona(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Phoenix' }).format(new Date());
}

/** "Fall 2026", "Spring 2027", "Summer 2027" */
export function semesterOf(date: string): string {
  const [y, m] = date.split('-').map(Number);
  const term = m <= 5 ? 'Spring' : m <= 7 ? 'Summer' : 'Fall';
  return `${term} ${y}`;
}

export type ProjectStatus = 'Active' | 'Growing' | 'Planned';

export interface Project {
  id: string;
  title: string;
  status: ProjectStatus;
  pillar: Pillar;
  summary: string;
  lead_role: string; // a role, never a person's name
  link?: string;
  featured?: boolean; // shown on the home page
}

export function allProjects(): Project[] {
  return projects as Project[];
}

export type SupporterType = 'Founding supporter' | 'Alumni speaker' | 'Mentor';
export const supporterTypes: SupporterType[] = ['Founding supporter', 'Alumni speaker', 'Mentor'];

export interface Supporter {
  name: string;
  type: SupporterType;
  year: string;
  permission: boolean; // only shown when true
}

/** Supporters with permission, grouped by type (empty groups left out). */
export function supportersByType(): { type: SupporterType; names: Supporter[] }[] {
  const ok = (supporters as Supporter[]).filter((s) => s.permission === true);
  return supporterTypes
    .map((type) => ({ type, names: ok.filter((s) => s.type === type) }))
    .filter((g) => g.names.length > 0);
}

// ---------- Alumni ----------

export interface Alum {
  name: string;
  years: string; // e.g. "2019–2023"
  org: ('EES' | 'WEC' | 'ODE')[];
  now: string; // current role
  quote: string;
  photo?: string;
  linkedin?: string;
  permission: boolean; // only shown when true
}

export const publicAlumni = () => (alumniData as Alum[]).filter((a) => a.permission === true);

// Rows marked "draft" show in `npm run dev` only, never in the built site.
const visible = <T extends { draft?: boolean }>(rows: T[]) =>
  rows.filter((r) => !r.draft || import.meta.env.DEV);

export function upcomingEvents(limit = Infinity): EventItem[] {
  const today = todayInArizona();
  return visible(events as EventItem[])
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit);
}

/** Past events grouped by semester, newest semester and newest event first. */
export function pastEventsBySemester(): { semester: string; events: EventItem[] }[] {
  const today = todayInArizona();
  const past = visible(events as EventItem[])
    .filter((e) => e.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));
  const groups = new Map<string, EventItem[]>();
  for (const e of past) {
    const s = semesterOf(e.date);
    groups.set(s, [...(groups.get(s) ?? []), e]);
  }
  return [...groups].map(([semester, events]) => ({ semester, events }));
}

export interface LearningModule {
  id: string;
  title: string;
  status: ProjectStatus;
  summary: string;
  lead_role: string; // a role, never a person's name
  link?: string; // empty until the module exists
  lessons?: { title: string; question: string; link: string }[]; // finished lessons, in order
  starts?: { question: string; topic: string; link: string }[]; // related spots on the map
}

/** Learning modules for /learn, lead module first. */
export function learningModules(): LearningModule[] {
  return learningJson.modules as LearningModule[];
}

/** Past events of one type, newest first (e.g. where the Innovative Technology team has been). */
export function pastEventsOfType(type: EventType): EventItem[] {
  const today = todayInArizona();
  return visible(events as EventItem[])
    .filter((e) => e.type === type && e.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function featuredProjects(limit = 3): Project[] {
  return (projects as Project[]).filter((p) => p.featured).slice(0, limit);
}

export function publicSupporters(limit = 6): Supporter[] {
  return (supporters as Supporter[]).filter((s) => s.permission === true).slice(0, limit);
}

// ---------- About page ----------
// Pillars, presidents and the timeline stay in JSON (not in the sheet).
import pillarsData from '../data/pillars.json';
import presidentsData from '../data/presidents.json';
import timelineData from '../data/timeline.json';

export type OrgId = 'esa' | 'ees' | 'wec' | 'ode';

export interface PillarInfo { name: Pillar; color: string; line: string; examples: string[] }
export interface Achievement { org: OrgId; title: string; year?: string }
export interface President { org: OrgId; name: string; term?: string }
export interface Advisor { name: string; title: string; department: string; photo?: string }
export interface Milestone { when: string; text: string; org: OrgId }

export const pillars = pillarsData as PillarInfo[];
export const timeline = timelineData as Milestone[];
export const advisors = advisorsData as Advisor[];

// ---------- Leadership ----------

export type BoardGroup = 'Coordination' | 'Domain leads' | 'Directors';
export const boardGroups: BoardGroup[] = ['Coordination', 'Domain leads', 'Directors'];

export interface BoardMember {
  role: string;
  name: string; // empty until the board is announced
  year: string;
  major: string;
  photo?: string;
  bio?: string;
  linkedin?: string;
  group: BoardGroup;
}

export const board = boardData as BoardMember[];
export const boardHasNames = () => board.some((m) => (m.name ?? '').trim() !== '');

// ---------- Members (dues-paying) ----------

export interface Member {
  name: string;
  year?: string; // e.g. "Junior", "Grad student"
  through: string; // last semester their dues cover, e.g. "Spring 2027"
  permission: boolean; // only shown when true
}

/** "Fall 2026" → sortable number. Unknown text → NaN. */
function termIndex(term: string): number {
  const m = /^(Spring|Summer|Fall)\s+(\d{4})$/i.exec((term ?? '').trim());
  if (!m) return NaN;
  const order = { spring: 0, summer: 1, fall: 2 } as Record<string, number>;
  return Number(m[2]) * 3 + order[m[1].toLowerCase()];
}

/** The membership semester right now. Over the summer, spring members stay listed. */
export function currentTerm(): string {
  const s = semesterOf(todayInArizona());
  return s.startsWith('Summer') ? s.replace('Summer', 'Spring') : s;
}

/** Members who opted in and whose dues cover the current semester, A–Z. */
export function currentMembers(): Member[] {
  const now = termIndex(currentTerm());
  return (membersData as Member[])
    .filter((m) => m.permission === true && (m.name ?? '').trim() !== '' && termIndex(m.through) >= now)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const achievementsFor = (org: OrgId) =>
  (achievementsData as Achievement[]).filter((a) => a.org === org);
export const presidentsFor = (org: OrgId) =>
  (presidentsData as President[]).filter((p) => p.org === org);


/** Speakers and organizations ESA (and EES before it) has hosted, newest first. Static list in src/data/speakers.json. */
export interface Speaker { date: string; org: string; speaker: string; topic: string }
export function pastSpeakers(): Speaker[] {
  return [...(speakersJson as Speaker[])].sort((a, b) => b.date.localeCompare(a.date));
}

// ---------------------------------------------------------------------------
// Research showcase (/research). Local JSON for now: src/data/research.json.
// Only finished work is published: an item shows only when it has "published": true
// (and its authors have agreed to have it on the site). Drafts stay in the file, hidden.
import researchJson from '../data/research.json';

export type ResearchStatus = 'Complete' | 'In revision' | 'In progress';
/** Where a model or theorem stands, from first question to ready to share. */
export type ModelStage = 'Question' | 'Drafted' | 'Tested' | 'Ready to share' | 'Parked';
export const modelStages: ModelStage[] = ['Question', 'Drafted', 'Tested', 'Ready to share'];

export interface ResearchItem {
  id: string;
  title: string;
  authors: string;
  status: ResearchStatus;
  field: string;
  year: string;
  question: string;
  summary: string;
  findings: string[];
  sources: string;
  link: string;
  /** Finished and approved for the site. Anything else stays hidden. */
  published?: boolean;
}

export interface ModelItem {
  id: string;
  title: string;
  author: string;
  stage: ModelStage;
  lenses: string[];
  question: string;
  claim: string;
  /** Optional page for a model that has its own write-up on the site. */
  link?: string;
  /** Finished and approved for the site. Anything else stays hidden. */
  published?: boolean;
}

export function featuredResearch(): ResearchItem[] {
  return (researchJson.featured as ResearchItem[]).filter((r) => r.published === true);
}
export function modelsInProgress(): ModelItem[] {
  return (researchJson.models as ModelItem[]).filter((m) => m.published === true && m.stage !== 'Parked');
}
export function memberResearch(): ResearchItem[] {
  return (researchJson.members as ResearchItem[]).filter((r) => r.published === true);
}

/** Remove bracketed placeholders ("[to confirm]") so unfinished notes in research.json never show on the page. */
export function hidePlaceholders(text: string): string {
  return text.replace(/\s*\[[^\]]*\]/g, '').trim();
}

// ---------------------------------------------------------------------------
// Arizona econ calendar (/calendar): every econ event in the state, not just ESA's.
// Two inputs, merged here:
//   1. src/data/az-events.auto.json — written each morning by scripts/fetch-az-events.mjs
//      (GitHub Action) from the Eller and ASU calendars. Never edit by hand.
//   2. Hand-added events — the "az_events" tab of the ESA Website Content sheet
//      (sources.json → azEvents), falling back to src/data/az-calendar.json.
import azAuto from '../data/az-events.auto.json';
import azCalendar from '../data/az-calendar.json';

export type AzCity = 'Tucson' | 'Phoenix–Tempe' | 'Flagstaff' | 'Prescott' | 'Online';
export const azCities: AzCity[] = ['Tucson', 'Phoenix–Tempe', 'Flagstaff', 'Prescott', 'Online'];
export const azTypes = ['Forecast & outlook', 'Research seminar', 'Policy & trade', 'Conference', 'Student competition', 'Networking'] as const;

export interface AzEvent {
  title: string;
  org: string;
  date: string; // YYYY-MM-DD
  start?: string; // "15:30", Arizona time
  end?: string;
  city: AzCity;
  venue: string;
  type: (typeof azTypes)[number];
  cost?: string; // "Free" | "Paid" | ""
  students?: boolean;
  url: string;
  note?: string;
  deadline?: string; // registration deadline, YYYY-MM-DD
  ongoing?: boolean; // on demand (podcast, recording): listed under "Available now"
  source?: string; // feed id; a hand-added event with a source replaces that feed's event on the same date
  draft?: boolean;
}
export interface AzAnnual { m: number; title: string; org: string; where: string; last: string; url: string; student?: boolean }

const azManualRows = await loadCollection('az-calendar', (sources as Record<string, string>).azEvents, azCalendar.events as unknown[], {
  expectedColumns: ['date', 'start', 'end', 'title', 'org', 'city', 'venue', 'type', 'cost', 'students', 'url', 'note', 'deadline', 'ongoing', 'source', 'draft'],
});

/** Upcoming and on-demand events, hand-added ones first on a clash. Past events are also hidden in the browser. */
export function azUpcoming(): AzEvent[] {
  const today = todayInArizona();
  const manual = visible(azManualRows as AzEvent[]).filter((e) => e.title && e.date);
  const replaced = new Set(manual.filter((e) => e.source).map((e) => `${e.source}|${e.date}`));
  const auto = (azAuto.events as AzEvent[]).filter((e) => !replaced.has(`${e.source}|${e.date}`));
  return [...manual, ...auto]
    .filter((e) => e.ongoing || e.date >= today)
    .sort((a, b) => Number(!!b.ongoing) - Number(!!a.ongoing) || a.date.localeCompare(b.date) || (a.start ?? '').localeCompare(b.start ?? ''));
}
export const azAnnual = azCalendar.annual as AzAnnual[];
export const azWeekly = azCalendar.weekly as { title: string; when: string; where: string; url: string }[];
export const azSources = azCalendar.sources as { name: string; what: string; url: string }[];
/** Feed health from the last fetch, for the "last updated" line. */
export const azFeedStatus = azAuto as unknown as { updated: string; sources: { id: string; name: string; ok: boolean; lastSuccess: string | null }[] };

// ---------------------------------------------------------------------------
// Get featured (/featured): the ways people end up on the site. src/data/featured.json.
import featuredJson from '../data/featured.json';
export interface FeatureWay { id: string; title: string; who: string; subject: string; send: string[]; shows: string; href: string; dues?: boolean }
export const featureWays = featuredJson as FeatureWay[];

// ---------------------------------------------------------------------------
// Board workplace (/workplace): which Google Sheets the page reads in the browser after sign-in.
// Public config only (sheet ids, ranges, links); the data itself never enters the build.
import workplaceJson from '../data/workplace.json';
export interface WorkplaceSheet { name: string; id: string; ranges: Record<string, string> }
export interface WorkplaceLink { title: string; note: string; sheet?: string; url?: string }
export const workplace = workplaceJson as unknown as { sheets: Record<string, WorkplaceSheet>; links: WorkplaceLink[] };

// ---------------------------------------------------------------------------
// Behavioral Revelation (/research/behavioral-revelation): Lawrence Zhang's program, one page per question.
// Words live in src/data/behavioral-revelation.json. A question with "published": false is named but gets no page.
import behavioralRevelationJson from '../data/behavioral-revelation.json';

export type ProgramStatus = 'Frozen' | 'Provisional' | 'Conceptual' | 'Superseded';
export interface ProgramLink { text: string; href: string }
export interface ProgramQuestion {
  slug: string; short: string; question: string; stage: string; summary: string; published?: boolean;
  why?: string[];
  status?: { name: string; status: ProgramStatus; note: string; href: string }[];
  evidence?: { lead: string; figures: { value: string; label: string }[]; limitsTitle: string; limits: string[]; link: ProgramLink };
  framework?: { title: string; body: string; link: ProgramLink };
  methods?: string[];
  tools?: { name: string; note: string; href: string }[];
  sources?: ProgramLink[];
  sourceNote?: string;
}
export const program = behavioralRevelationJson as unknown as {
  name: string; author: string; path: string; lede: string; ownership: string;
  statuses: Record<ProgramStatus, string>; questions: ProgramQuestion[];
};
export const programPages = () => program.questions.filter((q) => q.published !== false);

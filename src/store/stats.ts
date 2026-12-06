import { createStore } from './createStore';
import { clearPasscode, getPasscode, SCRIPT_URL, useSenderState } from './send';

/**
 * Stats for the coach page.
 *
 * The Sheet's script works out totals and the best single match for every team
 * (action 'stats') and this file asks for them, using the same address and
 * passcode as sending matches. The last good copy is kept in this browser, so
 * the page still shows numbers (marked with their age) if the internet drops.
 * A failed refresh never throws the copy away. No scouter names are sent.
 */

export const NUMBER_KEYS = [
  'autoSuccessful',
  'autoFailed',
  'teleSuccessful',
  'teleFailed',
  'teleFailedDefence',
  'foulOverPossession',
  'foulPinning',
  'foulOther',
] as const;

export const TICK_KEYS = [
  'autoLeave',
  'autoPark',
  'autoIntakeLeft',
  'autoIntakeTop',
  'autoIntakeBottom',
  'autoIntakeRight',
  'playedDefence',
  'endPark',
] as const;

/** The AUTO intake spots, in the order they are shown. The words are what the scouts see. */
export const INTAKE_SPOTS = [
  { key: 'blueTopGarden', label: 'Top garden (Blue)' },
  { key: 'blueRightFlower', label: 'Right flower (Blue)' },
  { key: 'blueBottom', label: 'Bottom (Blue)' },
  { key: 'redBottomGarden', label: 'Bottom garden (Red)' },
  { key: 'redLeftFlower', label: 'Left flower (Red)' },
  { key: 'redTopFlower', label: 'Top flower (Red)' },
] as const;

export type IntakeKey = (typeof INTAKE_SPOTS)[number]['key'];

export type NumberKey = (typeof NUMBER_KEYS)[number];
export type TickKey = (typeof TICK_KEYS)[number];

export interface PerMatch {
  match: number;
  numbers: Record<NumberKey, number>;
  ticks: Record<TickKey, number>;
}

export interface TeamStats {
  /** How many matches of this team are in the data (replaced rows left out). */
  matches: number;
  numbers: Record<NumberKey, { sum: number; max: number }>;
  /** How many matches the tick was on. */
  ticks: Record<TickKey, number>;
  /**
   * AUTO intake per spot. seen: matches where the spot was recorded at all (matches scouted before
   * the intake counts existed are not in it), tried: matches with the Tried tick or a count above
   * 0, count: total taken. Missing when the Sheet's script is older.
   */
  intake?: Record<IntakeKey, { seen: number; tried: number; count: number }>;
  /**
   * One entry per record (match number, the numbers and ticks of that record), so the last few
   * matches can be worked out. Missing when the Sheet's script is older.
   */
  perMatch?: PerMatch[];
  /** The latest few comments, oldest first. */
  comments: { match: number; text: string }[];
}

export interface StatsData {
  rows: number;
  highestMatch: number;
  /** The most recently received record. Null when the Sheet has no records. */
  latest: {
    match: number;
    team: number;
    receivedAt: string;
    scoutedAt: string;
  } | null;
  /** Keyed by team number as text. */
  teams: Record<string, TeamStats>;
  /** Team numbers scouted in each match (keyed by match number as text). Empty if the script is older. */
  matchTeams: Record<string, number[]>;
  /** The Sheet's own clock when it answered. */
  generatedAt: string;
  /** Team numbers that already have a pit scouting record. Empty if the script is older. */
  pitScouted: number[];
}

interface StatsState {
  data: StatsData | null;
  /** When this copy was fetched, in this computer's time (ISO). */
  loadedAt: string;
  /** Why the last refresh did not work. Empty when fine. */
  message: string;
  loading: boolean;
}

export const useStatsState = createStore<StatsState>(
  { data: null, loadedAt: '', message: '', loading: false },
  'qrScout.stats',
  { version: 1 },
);

/** What the coach has picked, kept so a reload keeps the same four teams. */
export type CoachView = 'all' | 'shooting' | 'auto' | 'teleop' | 'fouls' | 'pit' | 'drivetrain' | 'defence' | 'comments' | 'ranking' | 'alliances';

/** Which categories have Show more switched on. Shared by all four quadrants so their rows line up. */
export type Expandable = 'auto' | 'teleop' | 'fouls' | 'comments';

interface CoachState {
  /**
   * Quadrants in reading order: 0 top left, 1 top right, 2 bottom left, 3 bottom right.
   * The left column (0 and 2) is the red alliance and the right column (1 and 3) is blue.
   */
  picks: [string, string, string, string];
  view: CoachView;
  expanded: Record<Expandable, boolean>;
  /** The team shown in the Pit scouting tab. */
  pitTeam: string;
  /** The team shown in the Defence tab. */
  defenceTeam: string;
  /** Count practice matches in the numbers, graphs and calculations. Off by default. */
  includePractice: boolean;
  /** Hide the Fouls table in the All tab, so Auto and Teleop get more room. Off by default. */
  hideFouls?: boolean;
  /** Which matches count on the coach tabs: all, or each team's last 3, 2 or 1 (by match number). */
  window?: 'all' | '3' | '2' | '1';
  /** Leave out each team's best match among those counted. */
  dropBest?: boolean;
  /** Leave out each team's worst match among those counted. */
  dropWorst?: boolean;
}

export const useCoachState = createStore<CoachState>(
  {
    picks: ['', '', '', ''],
    view: 'all',
    expanded: { auto: false, teleop: false, fouls: false, comments: false },
    pitTeam: '',
    defenceTeam: '',
    includePractice: false,
    hideFouls: false,
  },
  'qrScout.coach',
  { version: 1 },
);

const REQUEST_TIMEOUT_MS = 20000;
const REFRESH_EVERY_MS = 60 * 1000;
const NEED_PASSCODE_MESSAGE =
  'Enter the scouting passcode to load the team stats.';

function isNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function parsePerMatch(raw: unknown): PerMatch[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: PerMatch[] = [];
  for (const e of raw as Record<string, unknown>[]) {
    if (!e || !isNumber(e.match)) return undefined;
    const nums = (e.numbers ?? {}) as Record<string, unknown>;
    const ticks = (e.ticks ?? {}) as Record<string, unknown>;
    const numbers = {} as PerMatch['numbers'];
    const tk = {} as PerMatch['ticks'];
    for (const k of NUMBER_KEYS) numbers[k] = isNumber(nums[k]) ? nums[k] : 0;
    for (const k of TICK_KEYS) tk[k] = isNumber(ticks[k]) ? ticks[k] : 0;
    out.push({ match: e.match, numbers, ticks: tk });
  }
  return out;
}

function parseMatchTeams(raw: unknown): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [m, list] of Object.entries(raw as object)) {
    if (Array.isArray(list)) out[m] = (list as unknown[]).filter(isNumber);
  }
  return out;
}

/** Checks the Sheet's answer. Returns null if it is not usable. */
export function parseStats(reply: unknown): StatsData | null {
  if (!reply || typeof reply !== 'object') return null;
  const r = reply as Record<string, unknown>;
  if (
    !isNumber(r.rows) ||
    !isNumber(r.highestMatch) ||
    !r.teams ||
    typeof r.teams !== 'object'
  ) {
    return null;
  }
  const teams: Record<string, TeamStats> = {};
  for (const [team, raw] of Object.entries(r.teams as object)) {
    const t = raw as Partial<TeamStats> | null;
    if (!t || !isNumber(t.matches) || !t.numbers || !t.ticks) return null;
    const numbers = {} as TeamStats['numbers'];
    for (const k of NUMBER_KEYS) {
      const n = (t.numbers as Record<string, { sum?: unknown; max?: unknown }>)[
        k
      ];
      if (!n || !isNumber(n.sum) || !isNumber(n.max)) return null;
      numbers[k] = { sum: n.sum, max: n.max };
    }
    const ticks = {} as TeamStats['ticks'];
    for (const k of TICK_KEYS) {
      const n = (t.ticks as Record<string, unknown>)[k];
      if (!isNumber(n)) return null;
      ticks[k] = n;
    }
    const comments = Array.isArray(t.comments)
      ? t.comments
          .filter(
            c =>
              c &&
              isNumber((c as { match: unknown }).match) &&
              typeof (c as { text: unknown }).text === 'string',
          )
          .map(c => ({ match: c.match, text: c.text }))
      : [];
    // Intake comes from the newer script. An older script sends none, and that is fine.
    let intake: TeamStats['intake'];
    const rawIntake = t.intake as
      | Record<string, { seen?: unknown; tried?: unknown; count?: unknown }>
      | undefined;
    if (rawIntake && typeof rawIntake === 'object') {
      const out = {} as NonNullable<TeamStats['intake']>;
      let good = true;
      for (const s of INTAKE_SPOTS) {
        const v = rawIntake[s.key];
        if (
          v &&
          isNumber(v.seen) &&
          isNumber(v.tried) &&
          isNumber(v.count)
        ) {
          out[s.key] = { seen: v.seen, tried: v.tried, count: v.count };
        } else {
          good = false;
        }
      }
      if (good) intake = out;
    }
    teams[team] = {
      matches: t.matches,
      numbers,
      ticks,
      intake,
      perMatch: parsePerMatch(t.perMatch),
      comments,
    };
  }
  const latestRaw = r.latest as Record<string, unknown> | null | undefined;
  const latest =
    latestRaw &&
    isNumber(latestRaw.match) &&
    isNumber(latestRaw.team) &&
    typeof latestRaw.receivedAt === 'string'
      ? {
          match: latestRaw.match,
          team: latestRaw.team,
          receivedAt: latestRaw.receivedAt,
          scoutedAt:
            typeof latestRaw.scoutedAt === 'string' ? latestRaw.scoutedAt : '',
        }
      : null;
  return {
    rows: r.rows,
    highestMatch: r.highestMatch,
    latest,
    teams,
    generatedAt: typeof r.generatedAt === 'string' ? r.generatedAt : '',
    matchTeams: parseMatchTeams(r.matchTeams),
    pitScouted: Array.isArray(r.pitScouted)
      ? (r.pitScouted as unknown[]).filter(isNumber)
      : [],
  };
}

function setMessage(message: string) {
  if (useStatsState.getState().message !== message) {
    useStatsState.setState({ message });
  }
}

/** Asks the Sheet for the stats. Safe to call at any time. */
/** The newest request wins, so switching the practice tick quickly never shows old numbers. */
let latestRequest = 0;

export async function refreshStats(force = false): Promise<void> {
  if (useStatsState.getState().loading && !force) return;
  const requestId = ++latestRequest;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    setMessage('No internet. Showing the last numbers that were loaded.');
    return;
  }
  const passcode = getPasscode();
  if (!passcode) {
    useSenderState.setState({
      needPasscode: true,
      passcodeMessage: NEED_PASSCODE_MESSAGE,
    });
    return;
  }
  useStatsState.setState({ loading: true });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        passcode,
        action: 'stats',
        includePractice: useCoachState.getState().includePractice,
      }),
      signal: controller.signal,
      redirect: 'follow',
    });
    if (!response.ok) {
      setMessage(`The Sheet answered ${response.status}`);
      return;
    }
    const reply = (await response.json()) as {
      status?: string;
      reason?: string;
    };
    if (reply.status === 'error' && reply.reason === 'wrong passcode') {
      clearPasscode();
      useSenderState.setState({
        needPasscode: true,
        passcodeMessage: 'That passcode was not accepted. Please try again.',
      });
      return;
    }
    if (reply.status === 'error' && reply.reason === 'no record') {
      // An older copy of the script treats every request as a match record.
      setMessage(
        'The Sheet script does not have the stats feature yet. Paste the new Code.gs into Apps Script and deploy a new version.',
      );
      return;
    }
    if (requestId !== latestRequest) return;
    const data = reply.status === 'ok' ? parseStats(reply) : null;
    if (!data) {
      setMessage(
        reply.status === 'error' && reply.reason
          ? `The Sheet could not give the stats: ${reply.reason}`
          : 'The Sheet did not give usable stats',
      );
      return;
    }
    useStatsState.setState({
      data,
      loadedAt: new Date().toISOString(),
      message: '',
    });
  } catch {
    setMessage('Could not reach the Sheet. Showing the last numbers loaded.');
  } finally {
    clearTimeout(timer);
    if (requestId === latestRequest) useStatsState.setState({ loading: false });
  }
}

let started = false;

/** Loads the stats now, when back online, when the tab is shown, and every minute. Call once. */
export function startStats() {
  if (started) return;
  started = true;
  // The flag is saved with the rest. If the page was closed during a refresh it
  // would stay on and block every later refresh, so clear it at the start.
  useStatsState.setState({ loading: false });
  void refreshStats();
  window.addEventListener('online', () => void refreshStats());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void refreshStats();
  });
  window.setInterval(() => void refreshStats(), REFRESH_EVERY_MS);
}

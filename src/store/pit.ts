import { clearPasscode, getPasscode, SCRIPT_URL, useSenderState } from './send';

/**
 * Pit scouting for the coach page (read only).
 *
 * The pit app saves what a team told its scout, and its robot photos and auto path
 * drawings, in the Sheet and a private Drive folder. The Sheet script hands one team's
 * answers (action 'pitView') and one picture at a time (action 'pitPicture') to this
 * page, using the same address and passcode as the match stats. The scout's name is
 * never sent. Nothing is kept after the page is closed.
 */

export interface PitAnswer {
  label: string;
  value: string;
}

export interface PitView {
  found: boolean;
  answers: PitAnswer[];
  comment: string;
  /** How many robot photos there are. */
  photos: number;
  /** The auto path drawings, with what the pit scout wrote for each. */
  paths: { label: string }[];
  /** The shooting tiles the pit scout chose, like B3 and C4. */
  tiles: string[];
  /** The one preferred tile (orange), or empty. */
  preferredTile: string;
  /** True when the picture of those tiles is stored. */
  tilesPicture: boolean;
  updatedAt: string;
}

const REQUEST_TIMEOUT_MS = 30000;
const VIEW_FRESH_MS = 60 * 1000;

const views = new Map<string, { at: number; view: PitView }>();
const pictures = new Map<string, string>();

export async function ask(body: object): Promise<Record<string, unknown>> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('No internet.');
  }
  const passcode = getPasscode();
  if (!passcode) {
    useSenderState.setState({
      needPasscode: true,
      passcodeMessage: 'Enter the scouting passcode to see the pit scouting.',
    });
    throw new Error('Enter the scouting passcode first.');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ passcode, ...body }),
      signal: controller.signal,
      redirect: 'follow',
    });
    if (!response.ok) throw new Error(`The Sheet answered ${response.status}.`);
    const reply = (await response.json()) as Record<string, unknown>;
    if (reply.status === 'error' && reply.reason === 'wrong passcode') {
      clearPasscode();
      useSenderState.setState({
        needPasscode: true,
        passcodeMessage: 'That passcode was not accepted. Please try again.',
      });
      throw new Error('That passcode was not accepted.');
    }
    if (reply.status === 'error' && reply.reason === 'no record') {
      throw new Error(
        'The Sheet script does not have the pit view yet. Paste the new Code.gs into Apps Script and deploy a new version.',
      );
    }
    if (reply.status !== 'ok') {
      throw new Error(
        typeof reply.reason === 'string'
          ? `The Sheet could not give that: ${reply.reason}`
          : 'The Sheet did not give a usable answer.',
      );
    }
    return reply;
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') {
      throw new Error('The Sheet took too long to answer.');
    }
    if (e instanceof TypeError) {
      throw new Error('Could not reach the Sheet.');
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** One team's pit answers. Kept for a minute, so flicking between views is quick. */
export async function loadPitView(
  team: string,
  force = false,
): Promise<PitView> {
  const cached = views.get(team);
  if (!force && cached && Date.now() - cached.at < VIEW_FRESH_MS) {
    return cached.view;
  }
  const r = await ask({ action: 'pitView', team: Number(team) });
  const view: PitView = {
    found: r.found === true,
    answers: Array.isArray(r.answers)
      ? (r.answers as PitAnswer[]).filter(
          a => a && typeof a.label === 'string' && typeof a.value === 'string',
        )
      : [],
    comment: typeof r.comment === 'string' ? r.comment : '',
    photos: typeof r.photos === 'number' ? r.photos : 0,
    paths: Array.isArray(r.paths)
      ? (r.paths as { label?: unknown }[]).map(p => ({
          label: typeof p?.label === 'string' ? p.label : '',
        }))
      : [],
    tiles: Array.isArray(r.tiles)
      ? (r.tiles as unknown[]).filter((x): x is string => typeof x === 'string')
      : [],
    preferredTile:
      typeof r.preferredTile === 'string' ? r.preferredTile : '',
    tilesPicture: r.tilesPicture === true,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : '',
  };
  views.set(team, { at: Date.now(), view });
  return view;
}

/** One picture as a data address an image can show. Kept until the page closes. */
export async function loadPitPicture(
  team: string,
  version: string,
  which: 'photo' | 'path' | 'tiles',
  n: number,
): Promise<string> {
  // The version (when the record arrived) is in the key, so a rescout shows new pictures.
  const key = `${team}|${version}|${which}|${n}`;
  const cached = pictures.get(key);
  if (cached) return cached;
  const r = await ask({ action: 'pitPicture', team: Number(team), which, n });
  if (typeof r.data !== 'string') {
    throw new Error('The Sheet did not give a picture.');
  }
  const url = `data:image/jpeg;base64,${r.data}`;
  pictures.set(key, url);
  return url;
}

import { createStore } from './createStore';
import { clearPasscode, getPasscode, SCRIPT_URL, useSenderState } from './send';

/**
 * The list of teams for the Team dropdown.
 *
 * The list lives in the "List of teams" tab of the master Sheet. The phone asks
 * the Sheet's script for it (same address and passcode as sending matches) and
 * keeps the last good copy in its own storage, so the dropdown still works
 * with no internet. A failed refresh never throws the copy away.
 */

export interface Team {
  number: number;
  name: string;
}

interface TeamsState {
  teams: Team[];
  /** When the copy on this phone was last refreshed from the Sheet. */
  loadedAt: string;
  /** Why the last refresh did not work, shown to the scout. Empty when fine. */
  message: string;
}

export const useTeamsState = createStore<TeamsState>(
  { teams: [], loadedAt: '', message: '' },
  'qrScout.teams',
  { version: 1 },
);

const REQUEST_TIMEOUT_MS = 20000;
const REFRESH_EVERY_MS = 5 * 60 * 1000;
const NEED_PASSCODE_MESSAGE =
  'Enter the scouting passcode to load the list of teams and send matches.';

/** Checks the Sheet's answer. Returns null if it is not a usable list. */
export function parseTeams(raw: unknown): Team[] | null {
  if (!Array.isArray(raw)) return null;
  const teams: Team[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const { number, name } = item as { number?: unknown; name?: unknown };
    if (!Number.isInteger(number) || (number as number) < 1) return null;
    teams.push({
      number: number as number,
      name: typeof name === 'string' ? name : '',
    });
  }
  return teams.sort((a, b) => a.number - b.number);
}

function setMessage(message: string) {
  if (useTeamsState.getState().message !== message) {
    useTeamsState.setState({ message });
  }
}

let loading = false;

/** Asks the Sheet for the teams. Safe to call at any time. */
export async function refreshTeams(): Promise<void> {
  if (loading) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const passcode = getPasscode();
  if (!passcode) {
    useSenderState.setState({
      needPasscode: true,
      passcodeMessage: NEED_PASSCODE_MESSAGE,
    });
    return;
  }
  loading = true;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ passcode, action: 'teams' }),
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
      teams?: unknown;
    };
    if (reply.status === 'error' && reply.reason === 'wrong passcode') {
      clearPasscode();
      useSenderState.setState({
        needPasscode: true,
        passcodeMessage: 'That passcode was not accepted. Please try again.',
      });
      return;
    }
    const teams = reply.status === 'ok' ? parseTeams(reply.teams) : null;
    if (!teams || teams.length === 0) {
      // Keep the copy already on the phone.
      setMessage(
        reply.status === 'error' && reply.reason
          ? `The Sheet could not give the list: ${reply.reason}`
          : 'The Sheet did not give a usable list of teams',
      );
      return;
    }
    useTeamsState.setState({
      teams,
      loadedAt: new Date().toISOString(),
      message: '',
    });
  } catch {
    setMessage('Could not reach the Sheet yet');
  } finally {
    clearTimeout(timer);
    loading = false;
  }
}

let started = false;

/**
 * Loads the team list now, when the phone comes back online, when the app
 * returns to the front, and every 5 minutes. Call once.
 */
export function startTeams() {
  if (started) return;
  started = true;
  void refreshTeams();
  window.addEventListener('online', () => void refreshTeams());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void refreshTeams();
  });
  window.setInterval(() => void refreshTeams(), REFRESH_EVERY_MS);
}

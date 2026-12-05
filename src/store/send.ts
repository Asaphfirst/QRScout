import { createStore } from './createStore';
import {
  buildCorrectionFrom,
  SavedRecord,
  saveRecord,
  updateRecord,
  useRecordsState,
} from './records';
import { useQRScoutState } from './store';

/**
 * Sends saved matches to the Google Sheet (Milestone 1B, step 3).
 *
 * How it works:
 * - Commit saves the match on the phone first (records.ts). Sending is a
 *   separate job that picks up every record whose status is 'waiting'.
 * - It sends one at a time, oldest first, and stops at the first sign of no
 *   internet. The records stay 'waiting' and are tried again later.
 * - A record is only marked 'sent' when the Sheet's script says ok. If the
 *   reply is lost after the Sheet saved it, the retry is harmless: the script
 *   recognises the record ID and answers ok without adding a second row.
 * - The passcode is typed once on each phone and kept in this phone's storage.
 *   It is never part of the code.
 */

// The address of the Apps Script web app. This is not a secret. The passcode
// is what protects the Sheet.
export const SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbymtX3ko2YtS_bkKAa-lt0VuOP-f18B6sd7X7b8wwn-TCh7yPOuULJS7j7NHC9KfmrKdg/exec';

const PASSCODE_KEY = 'qrScout.passcode';
const REQUEST_TIMEOUT_MS = 20000;
const RETRY_EVERY_MS = 30000;

interface SenderState {
  /** True while a send is in progress. */
  sending: boolean;
  /** True when a send needs the passcode and none (or a wrong one) is saved. */
  needPasscode: boolean;
  /** Shown with the passcode box, for example "That passcode was not accepted". */
  passcodeMessage: string;
}

export const useSenderState = createStore<SenderState>(
  { sending: false, needPasscode: false, passcodeMessage: '' },
  'qrScout.sender',
);

export function getPasscode(): string {
  try {
    return localStorage.getItem(PASSCODE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function savePasscode(passcode: string) {
  try {
    localStorage.setItem(PASSCODE_KEY, passcode.trim());
  } catch (e) {
    console.error('Could not store the passcode on this phone', e);
  }
  useSenderState.setState({ needPasscode: false, passcodeMessage: '' });
  void runQueue();
}

export function clearPasscode() {
  try {
    localStorage.removeItem(PASSCODE_KEY);
  } catch {
    // Nothing to do. The passcode box will ask again.
  }
}

/** The record as the Apps Script expects it (field names match its columns). */
function toPayload(record: SavedRecord) {
  const v = record.values;
  const num = (code: string) => Number(v[code]);
  const tick = (code: string) => v[code] === 'true';
  // A number for this alliance's counters. Empty for the other alliance, and for a record
  // saved on a phone before the counters existed.
  const forAlliance = (side: string, code: string) =>
    v.alliance === side && v[code] !== undefined && v[code] !== ''
      ? Number(v[code])
      : '';
  const tickForAlliance = (side: string, code: string) =>
    v.alliance === side && v[code] !== undefined ? v[code] === 'true' : '';
  return {
    matchNumber: num('matchNumber'),
    practice: tick('practice'),
    teamNumber: num('teamNumber'),
    scouter: v.scouter,
    alliance: v.alliance,
    startPos: v.startPos,
    autoSuccessful: num('autoSuccessful'),
    autoFailed: num('autoFailed'),
    autoLeave: tick('autoLeave'),
    autoPark: tick('autoPark'),
    autoIntakeLeft: tick('autoIntakeLeft'),
    autoIntakeTop: tick('autoIntakeTop'),
    autoIntakeBottom: tick('autoIntakeBottom'),
    autoIntakeRight: tick('autoIntakeRight'),
    teleSuccessful: num('teleSuccessful'),
    teleFailed: num('teleFailed'),
    teleFailedDefence: num('teleFailedDefence'),
    playedDefence: tick('playedDefence'),
    foulOverPossession: num('foulOverPossession'),
    foulPinning: num('foulPinning'),
    foulOther: num('foulOther'),
    endPark: tick('endPark'),
    comment: v.comment ?? '',
    event: record.event,
    scoutedAt: record.scoutedAt,
    appVersion: record.appVersion,
    configVersion: record.configVersion,
    recordId: record.recordId,
    correction: record.correction,
    // Intake counts after the Practice column. Only the scout's own alliance has them, so
    // the other alliance's counts are sent empty (they stay blank in the Sheet).
    autoCountBlueTopGarden: forAlliance('Blue', 'autoCountBlueTopGarden'),
    autoCountBlueRightFlower: forAlliance('Blue', 'autoCountBlueRightFlower'),
    autoCountBlueBottom: forAlliance('Blue', 'autoCountBlueBottom'),
    autoCountRedBottomGarden: forAlliance('Red', 'autoCountRedBottomGarden'),
    autoCountRedLeftFlower: forAlliance('Red', 'autoCountRedLeftFlower'),
    autoCountRedTopFlower: forAlliance('Red', 'autoCountRedTopFlower'),
    // "Tried to intake" ticks, after the counts. Same rule: only the scout's own alliance.
    autoTryBlueTopGarden: tickForAlliance('Blue', 'autoTryBlueTopGarden'),
    autoTryBlueRightFlower: tickForAlliance('Blue', 'autoTryBlueRightFlower'),
    autoTryBlueBottom: tickForAlliance('Blue', 'autoTryBlueBottom'),
    autoTryRedBottomGarden: tickForAlliance('Red', 'autoTryRedBottomGarden'),
    autoTryRedLeftFlower: tickForAlliance('Red', 'autoTryRedLeftFlower'),
    autoTryRedTopFlower: tickForAlliance('Red', 'autoTryRedTopFlower'),
  };
}

type Outcome =
  | { kind: 'sent' }
  | { kind: 'ignored'; message: string }
  | { kind: 'rejected'; message: string }
  | { kind: 'wrongPasscode' }
  | { kind: 'retry'; message: string };

// Problems on the Sheet's side, not with the record. Keep the record waiting.
const SERVER_SIDE_PROBLEMS = [
  'no passcode set',
  'sheet is not set up',
  'message is not valid JSON',
];

async function postRecord(
  record: SavedRecord,
  passcode: string,
): Promise<Outcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    // text/plain keeps this a simple request, so the browser does not need
    // Google's permission first (tested in step 0).
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ passcode, record: toPayload(record) }),
      signal: controller.signal,
      redirect: 'follow',
    });
    if (!response.ok) {
      return { kind: 'retry', message: `Sheet answered ${response.status}` };
    }
    let reply: { status?: string; reason?: string };
    try {
      reply = await response.json();
    } catch {
      return { kind: 'retry', message: 'Sheet gave an unreadable answer' };
    }
    switch (reply.status) {
      case 'ok':
        return { kind: 'sent' };
      case 'ignored':
        return {
          kind: 'ignored',
          message: 'The Sheet already has this match, team and scouter.',
        };
      case 'retry':
        return { kind: 'retry', message: 'Sheet was busy' };
      case 'error': {
        const reason = reply.reason ?? 'unknown reason';
        if (reason === 'wrong passcode') return { kind: 'wrongPasscode' };
        if (SERVER_SIDE_PROBLEMS.some(p => reason.startsWith(p))) {
          return { kind: 'retry', message: `Sheet problem: ${reason}` };
        }
        return { kind: 'rejected', message: reason };
      }
      default:
        return { kind: 'retry', message: 'Sheet gave an unexpected answer' };
    }
  } catch {
    return { kind: 'retry', message: 'No internet or no answer yet' };
  } finally {
    clearTimeout(timer);
  }
}

let running = false;

function nextWaiting(): SavedRecord | undefined {
  return useRecordsState
    .getState()
    .records.find(r => r.status === 'waiting' && !skippedThisRun.has(r.recordId));
}

// Records that could not be updated in storage during this run. Skipping them
// stops one stuck record from being sent over and over in a single run.
let skippedThisRun = new Set<string>();

/**
 * Sends every waiting record, oldest first. Safe to call at any time: if a run
 * is already going it does nothing.
 */
export async function runQueue(): Promise<void> {
  if (running) return;
  // Start every run with an empty skip list, before looking for work.
  // Otherwise a record that failed last time would never be tried again.
  skippedThisRun = new Set();
  if (!nextWaiting()) return;
  running = true;
  useSenderState.setState({ sending: true });
  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      markWaiting('No internet yet');
      return;
    }
    const passcode = getPasscode();
    if (!passcode) {
      useSenderState.setState({ needPasscode: true });
      return;
    }
    for (let record = nextWaiting(); record; record = nextWaiting()) {
      const outcome = await postRecord(record, passcode);
      const now = new Date().toISOString();
      const tries = (record.attempts ?? 0) + 1;
      skippedThisRun.add(record.recordId);
      if (outcome.kind === 'sent') {
        updateRecord(record.recordId, {
          status: 'sent',
          message: '',
          attempts: tries,
          lastTriedAt: now,
          sentAt: now,
        });
      } else if (outcome.kind === 'ignored' || outcome.kind === 'rejected') {
        updateRecord(record.recordId, {
          status: outcome.kind,
          message: outcome.message,
          attempts: tries,
          lastTriedAt: now,
        });
      } else if (outcome.kind === 'wrongPasscode') {
        clearPasscode();
        useSenderState.setState({
          needPasscode: true,
          passcodeMessage: 'That passcode was not accepted. Please try again.',
        });
        updateRecord(record.recordId, {
          message: 'Waiting for the right passcode',
          attempts: tries,
          lastTriedAt: now,
        });
        return;
      } else {
        // No internet, or the Sheet could not answer. Stop and try again later.
        updateRecord(record.recordId, {
          message: outcome.message,
          attempts: tries,
          lastTriedAt: now,
        });
        return;
      }
    }
  } finally {
    running = false;
    useSenderState.setState({ sending: false });
  }
}

function markWaiting(message: string) {
  for (const r of useRecordsState.getState().records) {
    if (r.status === 'waiting' && r.message !== message) {
      updateRecord(r.recordId, { message });
    }
  }
}

/**
 * Makes a new waiting record that replaces the Sheet's row for a match the
 * Sheet had ignored, then starts sending it. The earlier record is kept.
 */
export function replaceInSheet(earlier: SavedRecord): boolean {
  const delimiter = useQRScoutState.getState().formData.delimiter;
  const correction = buildCorrectionFrom(earlier, delimiter);
  const ok = saveRecord(correction);
  if (ok) void runQueue();
  return ok;
}

let started = false;

/**
 * Starts the automatic sending: now, whenever the phone comes back online,
 * whenever the app comes back to the front, and every 30 seconds while
 * anything is waiting. Call once.
 */
export function startSender() {
  if (started) return;
  started = true;
  void runQueue();
  window.addEventListener('online', () => void runQueue());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void runQueue();
  });
  window.setInterval(() => void runQueue(), RETRY_EVERY_MS);
}

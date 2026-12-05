import pkg from '../../package.json';
import { createStore } from './createStore';

/**
 * The list of matches saved on this phone (Milestone 1B, step 2).
 *
 * Rules for this list:
 * - It is stored under its own name ('qrScout.records'), separate from the form.
 *   Reset Form, Edit Config and config changes never touch it.
 * - Nothing in the app deletes a record. (A later step may mark one as sent.)
 * - On a store version change it keeps the data and writes a backup first.
 */

// Thin-stage constants. Change EVENT_NAME for another competition.
// CONFIG_VERSION must change whenever the form fields change.
export const EVENT_NAME = 'FTC National';
export const CONFIG_VERSION = 'full-11';
export const APP_VERSION: string = pkg.version;

const STORAGE_NAME = 'qrScout.records';

export interface SavedRecord {
  recordId: string;
  event: string;
  scoutedAt: string;
  appVersion: string;
  configVersion: string;
  correction: boolean;
  /** Form values by field code, as text. */
  values: Record<string, string>;
  /** The exact text put in the QR code: form values, then the extra columns. */
  qrText: string;
  /**
   * Sending state (step 3). 'waiting' records are sent automatically.
   * No status at all means the record was saved before sending existed. Those
   * are never sent, so old test records cannot reach the real Sheet.
   */
  status?: SendStatus;
  /** Plain-language note for the list, such as why it is still waiting. */
  message?: string;
  attempts?: number;
  lastTriedAt?: string;
  sentAt?: string;
}

export type SendStatus =
  | 'waiting' // saved, not in the Sheet yet
  | 'sent' // the Sheet confirmed it
  | 'rejected' // the Sheet refused it as a bad record, will not retry
  | 'ignored'; // the Sheet already had this match, team and scouter

interface RecordsState {
  records: SavedRecord[];
}

const initialState: RecordsState = { records: [] };

function migrateRecords(persisted: unknown, fromVersion: number): RecordsState {
  try {
    localStorage.setItem(
      `${STORAGE_NAME}.backup.v${fromVersion}`,
      JSON.stringify(persisted),
    );
  } catch (e) {
    console.error('Could not write a backup of the saved records', e);
  }
  return persisted as RecordsState;
}

export const useRecordsState = createStore<RecordsState>(
  initialState,
  STORAGE_NAME,
  { version: 1, migrate: migrateRecords },
);

/** Make a value safe for one QR cell (no line breaks and no tabs, because a tab separates the cells). */
export function fieldValueToQrString(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/\r\n|\r|\n|\t/g, ' ')
    .trim();
}

function newRecordId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  // Fallback, 36 characters from letters and numbers.
  let id = '';
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 36; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

/** Same event, match, team and scouter: the record key. */
function sameKey(a: SavedRecord, b: SavedRecord): boolean {
  return (
    a.event === b.event &&
    a.values.matchNumber === b.values.matchNumber &&
    (a.values.practice === 'true') === (b.values.practice === 'true') &&
    a.values.teamNumber === b.values.teamNumber &&
    a.values.scouter === b.values.scouter
  );
}

export function buildRecord(
  fieldValues: { code: string; value: unknown }[],
  delimiter: string,
  correction: boolean,
  event: string = EVENT_NAME,
): SavedRecord {
  const values: Record<string, string> = {};
  for (const f of fieldValues) {
    values[f.code] = fieldValueToQrString(f.value);
  }
  const record: SavedRecord = {
    recordId: newRecordId(),
    event,
    scoutedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    configVersion: CONFIG_VERSION,
    correction,
    values,
    qrText: '',
    status: 'waiting',
    attempts: 0,
  };
  record.qrText = [
    ...fieldValues.map(f => fieldValueToQrString(f.value)),
    record.event,
    record.scoutedAt,
    record.appVersion,
    record.configVersion,
    record.recordId,
    record.correction ? 'yes' : 'no',
  ].join(delimiter);
  return record;
}

/** Text shown on the QR picture and the title: which match and team it is. */
export function recordCaption(record: SavedRecord): string {
  return `MATCH ${record.values.matchNumber}   TEAM ${record.values.teamNumber}`;
}

export function recordFileName(record: SavedRecord): string {
  // A typed name can hold spaces or odd characters, so keep the file name plain.
  const who = record.values.scouter.replace(/[^A-Za-z0-9_-]+/g, '_');
  return `qr_m${record.values.matchNumber}_team${record.values.teamNumber}_${who}.png`;
}

/**
 * Changes fields of one saved record (status, message and so on).
 * Never throws: if the phone refuses the write the record keeps its old state
 * and will simply be tried again, which the Sheet handles safely.
 */
export function updateRecord(recordId: string, patch: Partial<SavedRecord>) {
  try {
    useRecordsState.setState(state => ({
      records: state.records.map(r =>
        r.recordId === recordId ? { ...r, ...patch } : r,
      ),
    }));
  } catch (e) {
    console.error('Could not update a saved record', e);
  }
}

/**
 * A new waiting record with the same values as an earlier one, marked as a
 * correction so the Sheet replaces its row. The earlier record is kept.
 */
export function buildCorrectionFrom(
  earlier: SavedRecord,
  delimiter: string,
): SavedRecord {
  const fieldValues = Object.entries(earlier.values).map(([code, value]) => ({
    code,
    value,
  }));
  // Keep the earlier record's event, so the Sheet matches it to the same row.
  return buildRecord(fieldValues, delimiter, true, earlier.event);
}

/** The most recent saved record with the same key, if any. */
export function findEarlier(candidate: SavedRecord): SavedRecord | undefined {
  const all = useRecordsState.getState().records;
  for (let i = all.length - 1; i >= 0; i--) {
    if (sameKey(all[i], candidate)) return all[i];
  }
  return undefined;
}

/**
 * Adds the record, then reads the phone's storage back to prove it is there.
 * Returns false if the phone refused to store it (for example private
 * browsing or full storage). In that case the record is removed again so the
 * count on screen is never wrong.
 */
export function saveRecord(record: SavedRecord): boolean {
  try {
    useRecordsState.setState(state => ({
      records: [...state.records, record],
    }));
    const raw = localStorage.getItem(STORAGE_NAME);
    const stored = raw ? JSON.parse(raw) : null;
    const found = Boolean(
      stored?.state?.records?.some(
        (r: SavedRecord) => r.recordId === record.recordId,
      ),
    );
    if (!found) throw new Error('record not found in storage after saving');
    return true;
  } catch (e) {
    console.error('Could not save the record on this phone', e);
    // Take it out of the on-screen list again. This write can fail for the
    // same reason as the first one, so it must never throw out of here.
    try {
      useRecordsState.setState(state => ({
        records: state.records.filter(r => r.recordId !== record.recordId),
      }));
    } catch (cleanupError) {
      console.error('Could not remove the unsaved record', cleanupError);
    }
    return false;
  }
}
